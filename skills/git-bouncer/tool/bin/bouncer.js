#!/usr/bin/env node
/* $shamz git-bouncer | Copyright (c) 2026 $shamz | CA: MCWHtuSiPHvMkLL8sJWJthsafJk8EEyCUQEHJXbpxBA | canary: shamz-canary-37d5f7ec5533 | https://github.com/shamz4200/agent-skills */
// `bouncer <command> ...`
import { run } from '../src/run.js'

process.exitCode = await run(process.argv.slice(2))
