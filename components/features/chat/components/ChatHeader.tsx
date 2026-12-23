import { BookOpen, SquarePen } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { CHAT_CONFIG } from "@/features/chat/config"
import ThemeToggle from "./ThemeToggle"

interface ChatHeaderProps {
  onNewChat: () => void
  hasMessages: boolean
}

export default function ChatHeader({
  onNewChat,
  hasMessages,
}: ChatHeaderProps) {
  return (
    <header className="safe-px flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card [@media(max-height:500px)]:h-12">
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary-soft-foreground"
          aria-hidden="true"
        >
          <BookOpen className="size-4" />
        </div>
        <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
          {CHAT_CONFIG.productName}
        </h1>
        <Separator
          orientation="vertical"
          className="hidden h-4 sm:inline-block"
        />
        <Badge
          variant="secondary"
          className="hidden max-w-48 truncate sm:inline-flex md:max-w-64"
        >
          <span
            className="size-1.5 shrink-0 rounded-full bg-success"
            aria-hidden="true"
          />
          <span className="truncate">{CHAT_CONFIG.kbLabel}</span>
        </Badge>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onNewChat}
                disabled={!hasMessages}
                aria-label="New chat"
                className="max-sm:size-8 max-sm:px-0 max-sm:pointer-coarse:size-11"
              >
                <SquarePen className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">New chat</span>
              </Button>
            }
          />
          <TooltipContent side="bottom">Start a new conversation</TooltipContent>
        </Tooltip>

        <ThemeToggle />
      </div>
    </header>
  )
}
