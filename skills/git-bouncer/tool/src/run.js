/* $shamz git-bouncer | Copyright (c) 2026 $shamz | CA: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA | canary: shamz-canary-37d5f7ec5533 | https://github.com/shamz4200/agent-skills */
// Shared entry for both binaries. An unexpected crash must not look like a verdict: it exits with
// EXIT.ERROR (2), never 1 (FAIL) or 0 (PASS), and its message is sanitized like any other output.
import { main, wantsJson } from './cli.js'
import { EXIT } from './verdict.js'
import { clean } from './ui/sanitize.js'
import { jsonResult } from './json-result.js'

export async function run(argv, opts = {}) {
  try {
    return await main(argv, opts)
  } catch (e) {
    process.stderr.write(`bouncer: internal error: ${clean(e && e.message ? e.message : e)}\n`)
    if (process.env.BOUNCER_DEBUG) process.stderr.write(`${clean(e && e.stack, { multiline: true })}\n`)
    // --json: one JSON object on every way out, a crash included.
    if (wantsJson(argv)) (opts.stdout ?? process.stdout).write(`${jsonResult({ verdict: 'incomplete', outcome: 'error', target: null, extra: { stage: 'internal', error: clean(e && e.message ? e.message : e, { max: 300 }), findings: [] } })}\n`)
    return EXIT.ERROR
  }
}
