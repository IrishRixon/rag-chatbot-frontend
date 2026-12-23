import React from "react"

import EmptyState from "@/features/chat/components/EmptyState"
import MessageItem from "@/features/chat/components/MessageItem"
import type { ChatMessage } from "@/features/chat/types"

interface MessageListProps {
  messages: ChatMessage[]
  containerRef: React.RefObject<HTMLDivElement | null>
  onScroll: () => void
  onSelectPrompt: (prompt: string) => void
  onRetry: (messageId: string) => void
  onRegenerate: (messageId: string) => void
  onFeedback: (messageId: string, feedback: "up" | "down") => void
  onSelectSource: (messageId: string, sourceIndex: number) => void
}

export default function MessageList({
  messages,
  containerRef,
  onScroll,
  onSelectPrompt,
  onRetry,
  onRegenerate,
  onFeedback,
  onSelectSource,
}: MessageListProps) {
  return (
    <div
      ref={containerRef}
      onScroll={onScroll}
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-label="Conversation messages"
      className="chat-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain"
    >
      <div className="safe-px mx-auto flex min-h-full w-full max-w-3xl flex-col py-6 2xl:max-w-4xl">
        {messages.length === 0 ? (
          <EmptyState onSelectPrompt={onSelectPrompt} />
        ) : (
          <div className="flex flex-col gap-6 pb-4">
            {messages.map((message) => (
              <MessageItem
                key={message.id}
                message={message}
                onRetry={onRetry}
                onRegenerate={onRegenerate}
                onFeedback={onFeedback}
                onSelectSource={onSelectSource}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
