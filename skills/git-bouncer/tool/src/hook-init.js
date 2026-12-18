/* $shamz git-bouncer | Copyright (c) 2026 $shamz | CA: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA | canary: shamz-canary-37d5f7ec5533 | https://github.com/shamz4200/agent-skills */
export const agents = ['claude', 'gemini', 'cursor']

export function hookInit(agent = 'claude') {
  const command = 'git-bouncer guard --hook ' + agent
  if (agent === 'cursor') return { version: 1, hooks: { beforeShellExecution: [{ command }] } }
  const claude = agent === 'claude'
  const event = claude ? 'PreToolUse' : 'BeforeTool'
  return { hooks: { [event]: [{ matcher: claude ? 'Bash' : 'run_shell_command', hooks: [{ type: 'command', command }] }] } }
}
