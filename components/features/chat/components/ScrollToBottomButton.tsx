import { ArrowDown } from "lucide-react"

import { Button } from "@/components/ui/button"

interface ScrollToBottomButtonProps {
  visible: boolean
  onClick: () => void
}

export default function ScrollToBottomButton({
  visible,
  onClick,
}: ScrollToBottomButtonProps) {
  if (!visible) return null

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onClick}
        aria-label="Scroll to latest message"
        className="pointer-events-auto rounded-full border-border bg-card text-foreground shadow-float hover:bg-accent"
      >
        <ArrowDown className="size-4" aria-hidden="true" />
      </Button>
    </div>
  )
}
