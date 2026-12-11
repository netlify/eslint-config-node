import { fileURLToPath } from 'url'

import { ESLint } from 'eslint'
import { expect, test } from 'vitest'

import { configs } from '../index.js'

const FIXTURES_DIR = fileURLToPath(new URL('fixtures', import.meta.url))

const lint = async function (config, files) {
  const eslint = new ESLint({ cwd: FIXTURES_DIR, overrideConfigFile: true, overrideConfig: config })
  const results = await eslint.lintFiles(files)
  return results.flatMap(({ messages }) => messages.map(({ ruleId }) => ruleId))
}

const VALID_FILES = ['_valid.mjs', 'valid.cjs', 'valid.ts', 'valid.md', 'valid.html']

Object.entries(configs).forEach(([name, config]) => {
  test(`${name}: valid files have no errors`, async () => {
    expect(await lint(config, VALID_FILES)).toEqual([])
  })

  test(`${name}: invalid files have errors`, async () => {
    const ruleIds = await lint(config, ['invalid.mjs'])
    expect(ruleIds).toContain('no-var')
    expect(ruleIds).toContain('import-x/no-anonymous-default-export')
  })
})
