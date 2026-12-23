import { AxiosError } from "axios"

import { apiClient } from "@/lib/axios-instance"
import type { ChatClient, ChatEvent, Source } from "@/features/chat/types"

const CHAT_ENDPOINT = process.env.NEXT_PUBLIC_CHAT_API_URL || "/api/chat"

function parseEventLine(line: string): ChatEvent | null {
  let raw = line.trim()
  if (!raw || raw.startsWith(":")) return null // SSE comment / keep-alive
  if (raw.startsWith("data:")) raw = raw.slice(5).trim()
  if (!raw) return null
  if (raw === "[DONE]") return { type: "done" }

  let payload: unknown
  try {
    payload = JSON.parse(raw)
  } catch {
    return null
  }
  if (!payload || typeof payload !== "object") return null

  const event = payload as { type?: unknown; text?: unknown; sources?: unknown; message?: unknown }

  switch (event.type) {
    case "retrieval_started":
      return { type: "retrieval_started" }
    case "sources":
      return Array.isArray(event.sources)
        ? { type: "sources", sources: event.sources as Source[] }
        : null
    case "token":
      return typeof event.text === "string"
        ? { type: "token", text: event.text }
        : null
    case "done":
      return { type: "done" }
    case "error":
      return {
        type: "error",
        message:
          typeof event.message === "string"
            ? event.message
            : "The chat service returned an error.",
      }
    default:
      return null
  }
}

function errorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    return err.response
      ? err.message
      : `Unable to reach the chat service: ${err.message}`
  }
  return err instanceof Error ? err.message : "Unable to reach the chat service."
}

export const apiChatClient: ChatClient = {
  async *stream({ messages, signal }): AsyncIterable<ChatEvent> {
    let stream: ReadableStream<Uint8Array>
    try {
      const { data } = await apiClient.post<ReadableStream<Uint8Array>>(
        CHAT_ENDPOINT,
        { messages },
        {
          adapter: "fetch", // the xhr adapter cannot stream
          responseType: "stream", // response.data is response.body
          timeout: 0, // the instance's 15s timeout would abort long answers mid-stream
          headers: {
            Accept: "text/event-stream, application/x-ndjson, application/json",
          },
          signal,
        }
      )
      stream = data
    } catch (err) {
      if (signal.aborted || (err instanceof AxiosError && err.code === "ERR_CANCELED")) {
        return
      }
      yield { type: "error", message: errorMessage(err) }
      return
    }

    if (typeof stream?.getReader !== "function") {
      yield { type: "error", message: "This browser cannot stream responses." }
      return
    }

    const reader = stream.getReader()
    const decoder = new TextDecoder()
    let buffer = ""
    let sawDone = false

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split(/\r?\n/)
        buffer = lines.pop() ?? ""

        for (const line of lines) {
          const event = parseEventLine(line)
          if (!event) continue
          if (event.type === "done") sawDone = true
          yield event
        }
      }

      for (const line of buffer.split(/\r?\n/)) {
        const event = parseEventLine(line)
        if (!event) continue
        if (event.type === "done") sawDone = true
        yield event
      }

      if (!signal.aborted && !sawDone) yield { type: "done" }
    } catch (err) {
      if (signal.aborted) return
      yield {
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "The response stream was interrupted.",
      }
    } finally {
      reader.releaseLock()
    }
  },
}
