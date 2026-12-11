#!/usr/bin/env node
import process, { argv, env } from 'process'

import { x } from 'tinyexec'

const [, , command] = argv
const isCI = Boolean(env.CI)

const runLocal = async function () {
  if (!isCI) {
    const { exitCode } = await x(command, [], { nodeOptions: { stdio: 'inherit', shell: true } })
    process.exitCode = exitCode ?? 1
  }
}

runLocal()
