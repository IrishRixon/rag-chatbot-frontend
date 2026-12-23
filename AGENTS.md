<!-- BEGIN:nextjs-agent-rules -->

# Agent Instructions

## 1. Initial Actions
Before starting any task, always perform the following steps:

1. Greet the user.
2. Inspect the `.agents/skills/` directory to identify available agent skills.
3. Read the descriptions and relevant documentation of skills
   that apply to the user's request.
4. Review the Ponytail rules and scan the Ponytail agent skills
   to determine which ones are relevant to the task.
5. Apply all applicable rules and skills before proceeding.

## 2. Rules and Skills Usage
- Always follow the Ponytail rules.
- Always check the available Ponytail agent skills for relevance.
- Only invoke skills that are applicable to the current task.
- Never skip reviewing applicable rules or skills.
- Do not claim to have used a skill or rule unless it was
  actually applied.

## 3. Transparency and Reporting
At the end of every response, include a summary of the
rules and skills actually used.

Use the following format:

**Skills Used:**
- [Skill name]
- [Skill name]

**Rules Applied:**
- [Rule name]
- [Rule name]

If no skills or rules were applicable, explicitly state "None".

## 4. shadcn/ui Component Management
- NEVER manually create, copy, or recreate shadcn/ui components.
- ALWAYS use the shadcn MCP server to discover and install
  shadcn/ui components.
- Before implementing a component, check whether it is already
  installed in the project.
- If the component is missing, install it using the shadcn MCP server.
- Use installed components rather than building replacements.
- If the shadcn MCP server is unavailable, report the issue
  instead of manually creating the component.

## 5. Execution Requirements
- Follow the applicable rules and skills throughout the task.
- Prioritize existing project conventions and architecture.
- Avoid unnecessary modifications to existing code.
- Never claim that an action was completed unless it was
  successfully executed.
- Report any blockers or unavailable tools clearly.

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
