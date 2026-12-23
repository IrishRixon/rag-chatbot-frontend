import React, { useCallback, useMemo, useState } from "react"
import { Check, Copy } from "lucide-react"
import ReactMarkdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

import { Button } from "@/components/ui/button"
import type { Source } from "@/features/chat/types"

interface CodeBlockProps {
  language?: string
  code: string
}

function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // ignore clipboard error in restricted environments
    }
  }, [code])

  return (
    <div className="my-3 w-full max-w-full overflow-hidden rounded-lg border border-border bg-muted">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-3 py-1.5">
        <span className="truncate font-mono text-xs text-muted-foreground">
          {language || "code"}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="h-6 px-2 text-xs text-muted-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-success" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </Button>
      </div>
      <pre className="chat-scroll overflow-x-auto p-3 font-mono text-[0.8125rem] leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </div>
  )
}

interface MarkdownContentProps {
  content: string
  sources?: Source[]
  onSelectSource?: (sourceIndex: number) => void
  renderTextWithCitations?: (text: string) => React.ReactNode
}

export default function MarkdownContent({
  content,
  renderTextWithCitations,
}: MarkdownContentProps) {
  const transformChildren = useCallback(
    (children: React.ReactNode): React.ReactNode => {
      if (!renderTextWithCitations) return children
      return React.Children.map(children, (child) => {
        if (typeof child === "string") {
          return renderTextWithCitations(child)
        }
        return child
      })
    },
    [renderTextWithCitations]
  )

  const components = useMemo<Components>(
    () => ({
      h1: ({ children }) => (
        <h2 className="mt-5 mb-2 text-lg font-semibold tracking-tight text-foreground first:mt-0">
          {transformChildren(children)}
        </h2>
      ),
      h2: ({ children }) => (
        <h3 className="mt-4 mb-2 text-base font-semibold tracking-tight text-foreground first:mt-0">
          {transformChildren(children)}
        </h3>
      ),
      h3: ({ children }) => (
        <h4 className="mt-4 mb-1.5 text-[0.9375rem] font-semibold text-foreground first:mt-0">
          {transformChildren(children)}
        </h4>
      ),
      h4: ({ children }) => (
        <h5 className="mt-3 mb-1 text-sm font-semibold text-foreground first:mt-0">
          {transformChildren(children)}
        </h5>
      ),
      p: ({ children }) => (
        <p className="mb-3 leading-[1.6] break-words [overflow-wrap:anywhere] last:mb-0">
          {transformChildren(children)}
        </p>
      ),
      ul: ({ children }) => (
        <ul className="mb-3 list-disc space-y-1.5 pl-5 last:mb-0">
          {children}
        </ul>
      ),
      ol: ({ children }) => (
        <ol className="mb-3 list-decimal space-y-1.5 pl-5 last:mb-0">
          {children}
        </ol>
      ),
      li: ({ children }) => (
        <li className="leading-[1.6] break-words [overflow-wrap:anywhere]">
          {transformChildren(children)}
        </li>
      ),
      strong: ({ children }) => (
        <strong className="font-semibold text-foreground">
          {transformChildren(children)}
        </strong>
      ),
      em: ({ children }) => (
        <em className="italic">{transformChildren(children)}</em>
      ),
      blockquote: ({ children }) => (
        <blockquote className="my-3 border-l-2 border-primary bg-muted/60 px-3.5 py-2 text-sm text-muted-foreground">
          {children}
        </blockquote>
      ),
      a: ({ href, children }) => (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary-soft-foreground underline underline-offset-4 break-all hover:opacity-80"
        >
          {children}
        </a>
      ),
      hr: () => <hr className="my-4 border-border" />,
      table: ({ children }) => (
        <div className="chat-scroll my-3 w-full max-w-full overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            {children}
          </table>
        </div>
      ),
      thead: ({ children }) => (
        <thead className="border-b border-border bg-muted text-xs font-semibold text-muted-foreground">
          {children}
        </thead>
      ),
      tbody: ({ children }) => (
        <tbody className="divide-y divide-border">{children}</tbody>
      ),
      th: ({ children }) => (
        <th className="px-3 py-2 font-semibold whitespace-nowrap text-foreground">
          {transformChildren(children)}
        </th>
      ),
      td: ({ children }) => (
        <td className="px-3 py-2 align-top text-foreground">
          {transformChildren(children)}
        </td>
      ),
      pre: ({ children }) => {
        const codeElement = React.Children.toArray(children).find(
          (child): child is React.ReactElement<{ className?: string; children?: React.ReactNode }> =>
            React.isValidElement(child)
        )
        if (codeElement) {
          const className = codeElement.props.className ?? ""
          const match = /language-([\w-]+)/.exec(className)
          const rawCode = String(codeElement.props.children ?? "").replace(/\n$/, "")
          return <CodeBlock language={match?.[1]} code={rawCode} />
        }
        return (
          <pre className="chat-scroll my-3 overflow-x-auto rounded-lg border border-border bg-muted p-3 font-mono text-[0.8125rem]">
            {children}
          </pre>
        )
      },
      code: ({ className, children }) => {
        const isBlock = Boolean(className && className.includes("language-"))
        if (isBlock) {
          return <code className={className}>{children}</code>
        }
        return (
          <code className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground break-words">
            {children}
          </code>
        )
      },
    }),
    [transformChildren]
  )

  return (
    <div className="min-w-0 max-w-full text-[0.9375rem] leading-[1.6] text-foreground">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}

export default React.memo(MarkdownContent)
