import { ArrowUpRight, BookOpenCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { CHAT_CONFIG } from "@/features/chat/config"

interface EmptyStateProps {
  onSelectPrompt: (prompt: string) => void
}

export default function EmptyState({ onSelectPrompt }: EmptyStateProps) {
  return (
    <Empty className="my-auto py-8 sm:py-12">
      <EmptyHeader className="max-w-lg">
        <EmptyMedia
          variant="icon"
          className="size-11 rounded-lg bg-primary-soft text-primary-soft-foreground [&_svg:not([class*='size-'])]:size-5"
        >
          <BookOpenCheck aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="text-lg font-semibold text-foreground sm:text-xl">
          Ask {CHAT_CONFIG.productName}
        </EmptyTitle>
        <EmptyDescription className="text-sm text-muted-foreground">
          {CHAT_CONFIG.kbDescription}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="mt-2 max-w-2xl">
        <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
          {CHAT_CONFIG.suggestedPrompts.map((prompt: string) => (
            <Button
              key={prompt}
              type="button"
              variant="outline"
              onClick={() => onSelectPrompt(prompt)}
              className="h-auto min-h-11 w-full items-start justify-between gap-2 px-3.5 py-2.5 text-left text-sm font-normal whitespace-normal text-foreground hover:bg-accent"
            >
              <span className="line-clamp-2 min-w-0 flex-1">{prompt}</span>
              <ArrowUpRight
                className="mt-0.5 size-4 shrink-0 text-subtle-foreground"
                aria-hidden="true"
              />
            </Button>
          ))}
        </div>
      </EmptyContent>
    </Empty>
  )
}
