import { fileURLToPath } from 'url'

import test from 'ava'
import { ESLint } from 'eslint'

import { configs } from '../index.js'

const FIXTURES_DIR = fileURLToPath(new URL('fixtures', import.meta.url))

const lint = async function (config, files) {
  const eslint = new ESLint({ cwd: FIXTURES_DIR, overrideConfigFile: true, overrideConfig: config })
  const results = await eslint.lintFiles(files)
  return results.flatMap(({ messages }) => messages.map(({ ruleId }) => ruleId))
}

const VALID_FILES = ['_valid.mjs', 'valid.cjs', 'valid.ts', 'valid.md', 'valid.html']

Object.entries(configs).forEach(([name, config]) => {
  test(`${name}: valid files have no errors`, async (t) => {
    t.deepEqual(await lint(config, VALID_FILES), [])
  })

  test(`${name}: invalid files have errors`, async (t) => {
    const ruleIds = await lint(config, ['invalid.mjs'])
    t.true(ruleIds.includes('no-var'))
    t.true(ruleIds.includes('import-x/no-anonymous-default-export'))
  })
})
