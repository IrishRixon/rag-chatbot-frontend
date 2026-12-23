import { useCallback, useEffect, useReducer, useRef } from "react"

import { apiChatClient } from "@/features/chat/lib/client"
import type { ChatEvent, ChatMessage, Source } from "@/features/chat/types"

interface ChatState {
  messages: ChatMessage[]
  activeAssistantId: string | null
  liveAnnouncement: string
  bannerError: string | null
}

type ChatAction =
  | {
      type: "START_SEND"
      userMessage: ChatMessage
      assistantMessage: ChatMessage
    }
  | {
      type: "PREPARE_REGENERATE"
      assistantId: string
      createdAt: number
    }
  | {
      type: "EVENT_RETRIEVAL_STARTED"
      assistantId: string
    }
  | {
      type: "EVENT_SOURCES"
      assistantId: string
      sources: Source[]
    }
  | {
      type: "APPEND_TOKENS"
      assistantId: string
      text: string
    }
  | {
      type: "EVENT_DONE"
      assistantId: string
    }
  | {
      type: "EVENT_ERROR"
      assistantId: string
      message: string
    }
  | {
      type: "STOP"
      assistantId: string
    }
  | {
      type: "SET_FEEDBACK"
      messageId: string
      feedback: "up" | "down" | undefined
    }
  | {
      type: "SET_BANNER_ERROR"
      message: string | null
    }
  | {
      type: "NEW_CHAT"
    }

const initialState: ChatState = {
  messages: [],
  activeAssistantId: null,
  liveAnnouncement: "",
  bannerError: null,
}

function createId(prefix: string): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function updateMessageById(
  messages: ChatMessage[],
  id: string,
  updater: (msg: ChatMessage) => ChatMessage
): ChatMessage[] {
  return messages.map((msg) => (msg.id === id ? updater(msg) : msg))
}

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "START_SEND":
      return {
        ...state,
        messages: [
          ...state.messages,
          action.userMessage,
          action.assistantMessage,
        ],
        activeAssistantId: action.assistantMessage.id,
        liveAnnouncement: "Searching knowledge base",
        bannerError: null,
      }

    case "PREPARE_REGENERATE":
      return {
        ...state,
        messages: updateMessageById(
          state.messages,
          action.assistantId,
          (msg) => ({
            ...msg,
            content: "",
            status: "retrieving",
            sources: undefined,
            error: undefined,
            feedback: undefined,
            createdAt: action.createdAt,
          })
        ),
        activeAssistantId: action.assistantId,
        liveAnnouncement: "Searching knowledge base",
        bannerError: null,
      }

    case "EVENT_RETRIEVAL_STARTED":
      return {
        ...state,
        messages: updateMessageById(
          state.messages,
          action.assistantId,
          (msg) => ({
            ...msg,
            status: "retrieving",
          })
        ),
        liveAnnouncement: "Searching knowledge base",
      }

    case "EVENT_SOURCES":
      return {
        ...state,
        messages: updateMessageById(
          state.messages,
          action.assistantId,
          (msg) => ({
            ...msg,
            sources: action.sources,
          })
        ),
      }

    case "APPEND_TOKENS":
      return {
        ...state,
        messages: updateMessageById(
          state.messages,
          action.assistantId,
          (msg) => ({
            ...msg,
            status: "streaming",
            content: msg.content + action.text,
          })
        ),
      }

    case "EVENT_DONE": {
      const target = state.messages.find((m) => m.id === action.assistantId)
      const sourceCount = target?.sources?.length ?? 0
      const announcement =
        sourceCount > 0
          ? `Answer ready, ${sourceCount} ${sourceCount === 1 ? "source" : "sources"}`
          : "Answer ready, no matching sources found"
      return {
        ...state,
        messages: updateMessageById(
          state.messages,
          action.assistantId,
          (msg) => ({
            ...msg,
            status: "complete",
          })
        ),
        activeAssistantId:
          state.activeAssistantId === action.assistantId
            ? null
            : state.activeAssistantId,
        liveAnnouncement: announcement,
      }
    }

    case "EVENT_ERROR":
      return {
        ...state,
        messages: updateMessageById(
          state.messages,
          action.assistantId,
          (msg) => ({
            ...msg,
            status: "error",
            error: action.message,
          })
        ),
        activeAssistantId:
          state.activeAssistantId === action.assistantId
            ? null
            : state.activeAssistantId,
        liveAnnouncement: `Error: ${action.message}`,
      }

    case "STOP":
      return {
        ...state,
        messages: updateMessageById(
          state.messages,
          action.assistantId,
          (msg) => ({
            ...msg,
            status: "stopped",
          })
        ),
        activeAssistantId:
          state.activeAssistantId === action.assistantId
            ? null
            : state.activeAssistantId,
        liveAnnouncement: "Generation stopped",
      }

    case "SET_FEEDBACK":
      return {
        ...state,
        messages: updateMessageById(
          state.messages,
          action.messageId,
          (msg) => ({
            ...msg,
            feedback: action.feedback,
          })
        ),
      }

    case "SET_BANNER_ERROR":
      return {
        ...state,
        bannerError: action.message,
      }

    case "NEW_CHAT":
      return {
        ...initialState,
        liveAnnouncement: "Started a new conversation",
      }

    default:
      return state
  }
}

export function useChat() {
  const [state, dispatch] = useReducer(chatReducer, initialState)
  const abortRef = useRef<AbortController | null>(null)
  const messagesRef = useRef<ChatMessage[]>(state.messages)
  const activeIdRef = useRef<string | null>(state.activeAssistantId)

  // Token batching refs (flush at most once per animation frame)
  const tokenBufferRef = useRef("")
  const tokenTargetIdRef = useRef<string | null>(null)
  const rafIdRef = useRef<number | null>(null)

  useEffect(() => {
    messagesRef.current = state.messages
    activeIdRef.current = state.activeAssistantId
  }, [state.messages, state.activeAssistantId])

  const flushTokenBuffer = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }
    if (tokenBufferRef.current && tokenTargetIdRef.current) {
      const text = tokenBufferRef.current
      const assistantId = tokenTargetIdRef.current
      tokenBufferRef.current = ""
      dispatch({ type: "APPEND_TOKENS", assistantId, text })
    }
  }, [])

  const queueToken = useCallback((assistantId: string, text: string) => {
    tokenTargetIdRef.current = assistantId
    tokenBufferRef.current += text
    if (rafIdRef.current === null) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null
        if (tokenBufferRef.current && tokenTargetIdRef.current) {
          const buffered = tokenBufferRef.current
          const targetId = tokenTargetIdRef.current
          tokenBufferRef.current = ""
          dispatch({
            type: "APPEND_TOKENS",
            assistantId: targetId,
            text: buffered,
          })
        }
      })
    }
  }, [])

  const cancelInFlight = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }
    tokenBufferRef.current = ""
    tokenTargetIdRef.current = null
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      cancelInFlight()
    }
  }, [cancelInFlight])

  const runStream = useCallback(
    async (
      assistantId: string,
      history: Pick<ChatMessage, "role" | "content">[]
    ) => {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        dispatch({
          type: "EVENT_ERROR",
          assistantId,
          message:
            "You appear to be offline. Reconnect to the network and retry.",
        })
        return
      }

      const controller = new AbortController()
      abortRef.current = controller

      const handleEvent = (event: ChatEvent) => {
        if (controller.signal.aborted) return
        switch (event.type) {
          case "retrieval_started":
            dispatch({ type: "EVENT_RETRIEVAL_STARTED", assistantId })
            break
          case "sources":
            dispatch({
              type: "EVENT_SOURCES",
              assistantId,
              sources: event.sources,
            })
            break
          case "token":
            queueToken(assistantId, event.text)
            break
          case "done":
            flushTokenBuffer()
            dispatch({ type: "EVENT_DONE", assistantId })
            break
          case "error":
            flushTokenBuffer()
            dispatch({
              type: "EVENT_ERROR",
              assistantId,
              message: event.message,
            })
            break
        }
      }

      try {
        for await (const event of apiChatClient.stream({
          messages: history,
          signal: controller.signal,
        })) {
          handleEvent(event)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          flushTokenBuffer()
          dispatch({
            type: "EVENT_ERROR",
            assistantId,
            message:
              err instanceof Error
                ? err.message
                : "An unexpected error occurred while generating the answer.",
          })
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null
        }
      }
    },
    [flushTokenBuffer, queueToken]
  )

  const send = useCallback(
    (rawText: string): boolean => {
      const content = rawText.trim()
      if (!content) return false
      if (activeIdRef.current !== null) return false

      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        dispatch({
          type: "SET_BANNER_ERROR",
          message:
            "You are currently offline. Your draft was kept — try sending again once reconnected.",
        })
        return false
      }

      const now = Date.now()
      const userMessage: ChatMessage = {
        id: createId("user"),
        role: "user",
        content,
        createdAt: now,
        status: "complete",
      }
      const assistantMessage: ChatMessage = {
        id: createId("assistant"),
        role: "assistant",
        content: "",
        createdAt: now + 1,
        status: "retrieving",
      }

      const history = [
        ...messagesRef.current.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        { role: userMessage.role, content: userMessage.content },
      ]

      dispatch({ type: "START_SEND", userMessage, assistantMessage })
      void runStream(assistantMessage.id, history)
      return true
    },
    [runStream]
  )

  const stop = useCallback(() => {
    const activeId = activeIdRef.current
    if (!activeId) return
    flushTokenBuffer()
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
    dispatch({ type: "STOP", assistantId: activeId })
  }, [flushTokenBuffer])

  const rerunAssistantMessage = useCallback(
    (assistantId: string) => {
      const currentMessages = messagesRef.current
      const targetIndex = currentMessages.findIndex(
        (m) => m.id === assistantId && m.role === "assistant"
      )
      if (targetIndex === -1) return

      if (activeIdRef.current !== null) {
        cancelInFlight()
      }

      const history = currentMessages
        .slice(0, targetIndex)
        .map((m) => ({ role: m.role, content: m.content }))

      dispatch({
        type: "PREPARE_REGENERATE",
        assistantId,
        createdAt: Date.now(),
      })
      void runStream(assistantId, history)
    },
    [cancelInFlight, runStream]
  )

  const retry = useCallback(
    (assistantId: string) => {
      rerunAssistantMessage(assistantId)
    },
    [rerunAssistantMessage]
  )

  const regenerate = useCallback(
    (assistantId: string) => {
      rerunAssistantMessage(assistantId)
    },
    [rerunAssistantMessage]
  )

  const newChat = useCallback(() => {
    cancelInFlight()
    dispatch({ type: "NEW_CHAT" })
  }, [cancelInFlight])

  const setFeedback = useCallback(
    (messageId: string, feedback: "up" | "down") => {
      const target = messagesRef.current.find((m) => m.id === messageId)
      const next = target?.feedback === feedback ? undefined : feedback
      dispatch({ type: "SET_FEEDBACK", messageId, feedback: next })
    },
    []
  )

  const dismissBannerError = useCallback(() => {
    dispatch({ type: "SET_BANNER_ERROR", message: null })
  }, [])

  return {
    messages: state.messages,
    isGenerating: state.activeAssistantId !== null,
    activeAssistantId: state.activeAssistantId,
    liveAnnouncement: state.liveAnnouncement,
    bannerError: state.bannerError,
    send,
    stop,
    retry,
    regenerate,
    newChat,
    setFeedback,
    dismissBannerError,
  }
}
