#!/bin/sh
# Rechaza cualquier navegador que no sea agent-browser (ver AGENTS.md → «Navegador: solo agent-browser»).
cat >/dev/null
cat <<'JSON'
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"En este repositorio el único navegador es agent-browser. Usa `npx agent-browser` por Bash (carga antes `npx agent-browser skills get core`). Para Storybook: `npm run storybook` en segundo plano y `npx agent-browser open http://localhost:6006`."}}
JSON
