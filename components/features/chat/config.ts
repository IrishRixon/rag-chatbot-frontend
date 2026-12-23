export const CHAT_CONFIG = {
  productName: "Atlas Knowledge",
  kbLabel: "Product & Engineering Docs",
  kbDescription:
    "Ask questions across internal architecture specs, runbooks, API references, and security policies. Every answer cites the exact retrieved source passages.",
  disclaimer:
    "Answers are generated from your knowledge base. Verify important information.",
  suggestedPrompts: [
    "How does token refresh work in our authentication service?",
    "Summarize the incident escalation steps for P1 outages",
    "Show the rate-limiting tiers and SDK retry example (/long)",
    "What is our policy on personal VPN software? (/nosources)",
  ],
} as const
