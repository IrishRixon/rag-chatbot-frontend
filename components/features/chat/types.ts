export type Role = "user" | "assistant"

export type MessageStatus =
  | "retrieving" // backend is searching the knowledge base
  | "streaming" // tokens are arriving
  | "complete"
  | "stopped" // user pressed Stop
  | "error"

export interface Source {
  id: string
  title: string // document name
  type?: "pdf" | "doc" | "web" | "sheet" | "other"
  url?: string
  page?: number
  score?: number // 0..1 relevance, optional
  snippet: string // retrieved chunk text
}

export interface ChatMessage {
  id: string
  role: Role
  content: string // markdown; may contain [1], [2] citation markers
  createdAt: number
  status: MessageStatus
  sources?: Source[] // citation [n] maps to sources[n - 1]
  error?: string
  feedback?: "up" | "down"
}

export type ChatEvent =
  | { type: "retrieval_started" }
  | { type: "sources"; sources: Source[] }
  | { type: "token"; text: string }
  | { type: "done" }
  | { type: "error"; message: string }

export interface ChatClient {
  stream(input: {
    messages: Pick<ChatMessage, "role" | "content">[]
    signal: AbortSignal
  }): AsyncIterable<ChatEvent>
}
