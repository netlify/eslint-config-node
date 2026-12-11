#!/usr/bin/env node
import process, { argv } from 'process'

import { x } from 'tinyexec'

const [, , npmScript, npmScriptOnError] = argv

// Run a npm script. If that script fails, another npm script is run.
// We use this for example with ESLint and Prettier to be able to fail if
// anything should be autofixed, while still autofixing it. Those tools do not
// provide good CLI flags for this.
const runOnError = async function () {
  const { exitCode } = await runNpmScript(npmScript)
  if (exitCode === 0) {
    return
  }

  await runNpmScript(npmScriptOnError)
  process.exitCode = exitCode ?? DEFAULT_ERROR_EXIT_CODE
}

const runNpmScript = function (npmScriptName) {
  return x('npm', ['run', npmScriptName], { nodeOptions: { stdio: 'inherit' } })
}

const DEFAULT_ERROR_EXIT_CODE = 1

runOnError()
