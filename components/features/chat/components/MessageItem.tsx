import React from "react"
import { Sparkles } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import MarkdownContent from "@/features/chat/components/MarkdownContent"
import type { ChatMessage } from "@/features/chat/types"

interface MessageItemProps {
  message: ChatMessage
  onRetry: (messageId: string) => void
  onRegenerate: (messageId: string) => void
  onFeedback: (messageId: string, feedback: "up" | "down") => void
  onSelectSource: (messageId: string, sourceIndex: number) => void
}

function formatTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(timestamp))
  } catch {
    return ""
  }
}

function MessageItem({ message }: MessageItemProps) {
  if (message.role === "user") {
    return (
      <article
        aria-label="Your message"
        className="flex flex-col items-end gap-1"
      >
        <div className="max-w-[85%] rounded-xl bg-primary px-4 py-2.5 text-[0.9375rem] leading-[1.6] whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-primary-foreground sm:max-w-[80%] lg:max-w-[75%]">
          {message.content}
        </div>
        <time
          dateTime={new Date(message.createdAt).toISOString()}
          className="px-1 text-xs text-subtle-foreground"
        >
          {formatTime(message.createdAt)}
        </time>
      </article>
    )
  }

  return (
    <article
      aria-label="Assistant response"
      className="group/message flex min-w-0 items-start gap-3"
    >
      <Avatar size="sm" className="mt-0.5 shrink-0">
        <AvatarFallback className="bg-primary-soft text-primary-soft-foreground">
          <Sparkles className="size-3.5" aria-hidden="true" />
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1 space-y-2.5">
        {message.content && <MarkdownContent content={message.content} />}
        {message.status === "stopped" && (
          <p className="text-xs text-subtle-foreground">Generation stopped.</p>
        )}
      </div>
    </article>
  )
}

export default React.memo(MessageItem)
