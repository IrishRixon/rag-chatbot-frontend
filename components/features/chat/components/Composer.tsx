import React, { useCallback, useEffect, useRef } from "react"
import { ArrowUp, Square } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { CHAT_CONFIG } from "@/features/chat/config"
import { useMediaQuery } from "@/features/chat/hooks/useMediaQuery"

interface ComposerProps {
  value: string
  onChange: (value: string) => void
  onSend: (text: string) => boolean
  onStop: () => void
  isGenerating: boolean
}

export default function Composer({
  value,
  onChange,
  onSend,
  onStop,
  isGenerating,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const isShortViewport = useMediaQuery("(max-height: 500px)")
  const isFinePointer = useMediaQuery("(pointer: fine)")

  const maxHeightPx = isShortViewport ? 104 : 200

  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    const nextHeight = Math.min(el.scrollHeight, maxHeightPx)
    el.style.height = `${nextHeight}px`
    el.style.overflowY = el.scrollHeight > maxHeightPx ? "auto" : "hidden"
  }, [maxHeightPx])

  useEffect(() => {
    resizeTextarea()
  }, [value, resizeTextarea])

  useEffect(() => {
    if (isFinePointer && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [isFinePointer])

  const submitDraft = useCallback(() => {
    if (isGenerating) return
    const trimmed = value.trim()
    if (!trimmed) return
    const accepted = onSend(trimmed)
    if (accepted) {
      onChange("")
    }
  }, [isGenerating, value, onSend, onChange])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    submitDraft()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (e.nativeEvent.isComposing) return
      e.preventDefault()
      submitDraft()
    }
  }

  const canSend = value.trim().length > 0 && !isGenerating

  return (
    <div className="safe-px safe-pb shrink-0 border-t border-border bg-background pt-3 [@media(max-height:500px)]:pt-2">
      <div className="mx-auto w-full max-w-3xl 2xl:max-w-4xl">
        <form onSubmit={handleSubmit} aria-label="Send a message">
          <InputGroup className="items-end px-1 py-1">
            <InputGroupTextarea
              ref={textareaRef}
              rows={1}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your knowledge base…"
              aria-label="Message input"
              className="chat-scroll min-h-[2.75rem] px-2.5 py-2.5 leading-6"
            />
            <InputGroupAddon align="inline-end" className="self-end pb-1 pr-1">
              {isGenerating ? (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <InputGroupButton
                        type="button"
                        variant="destructive"
                        size="icon-sm"
                        onClick={onStop}
                        aria-label="Stop generating"
                        className="rounded-lg"
                      >
                        <Square className="size-3.5 fill-current" aria-hidden="true" />
                      </InputGroupButton>
                    }
                  />
                  <TooltipContent side="top">Stop generating</TooltipContent>
                </Tooltip>
              ) : (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <InputGroupButton
                        type="submit"
                        variant="default"
                        size="icon-sm"
                        disabled={!canSend}
                        aria-label="Send message"
                        className="rounded-lg"
                      >
                        <ArrowUp className="size-4" aria-hidden="true" />
                      </InputGroupButton>
                    }
                  />
                  <TooltipContent side="top">Send message</TooltipContent>
                </Tooltip>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-xs text-subtle-foreground">
          <p>{CHAT_CONFIG.disclaimer}</p>
          <p className="hidden items-center gap-1 pointer-fine:flex">
            <Kbd>Enter</Kbd>
            <span>to send</span>
            <span aria-hidden="true">·</span>
            <Kbd>Shift</Kbd>
            <span>+</span>
            <Kbd>Enter</Kbd>
            <span>new line</span>
          </p>
        </div>
      </div>
    </div>
  )
}
