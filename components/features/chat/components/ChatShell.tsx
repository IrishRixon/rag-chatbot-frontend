import { useCallback, useState } from "react"

import { TooltipProvider } from "@/components/ui/tooltip"
import ChatHeader from "@/features/chat/components/ChatHeader"
import Composer from "@/features/chat/components/Composer"
import MessageList from "@/features/chat/components/MessageList"
import ScrollToBottomButton from "@/features/chat/components/ScrollToBottomButton"
import { useAutoScroll } from "@/features/chat/hooks/useAutoScroll"
import { useChat } from "@/features/chat/hooks/useChat"

export default function ChatShell() {
  const {
    messages,
    isGenerating,
    liveAnnouncement,
    send,
    stop,
    retry,
    regenerate,
    newChat,
    setFeedback,
  } = useChat()

  const [draft, setDraft] = useState("")

  const lastMessage = messages[messages.length - 1]
  const scrollKey = lastMessage
    ? `${messages.length}:${lastMessage.id}:${lastMessage.status}:${lastMessage.content.length}`
    : "empty"

  const { containerRef, isAtBottom, handleScroll, scrollToBottom } =
    useAutoScroll<HTMLDivElement>(scrollKey)

  const handleSelectPrompt = useCallback(
    (prompt: string) => {
      send(prompt)
    },
    [send]
  )

  const handleNewChat = useCallback(() => {
    newChat()
  }, [newChat])

  const handleSelectSource = useCallback(() => {}, [])

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-screen h-dvh w-full flex-col overflow-hidden bg-background text-foreground">
        <ChatHeader onNewChat={handleNewChat} hasMessages={messages.length > 0} />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
              <MessageList
                messages={messages}
                containerRef={containerRef}
                onScroll={handleScroll}
                onSelectPrompt={handleSelectPrompt}
                onRetry={retry}
                onRegenerate={regenerate}
                onFeedback={setFeedback}
                onSelectSource={handleSelectSource}
              />
              <ScrollToBottomButton
                visible={messages.length > 0 && !isAtBottom}
                onClick={() => scrollToBottom("smooth")}
              />
            </div>
            <Composer
              value={draft}
              onChange={setDraft}
              onSend={send}
              onStop={stop}
              isGenerating={isGenerating}
            />
          </main>
        </div>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>
      </div>
    </TooltipProvider>
  )
}
