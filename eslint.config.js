import { configs } from './index.js'

const config = [
  { ignores: ['test/fixtures/'] },
  ...configs.esm,
  {
    files: ['index.js'],
    rules: {
      'max-lines': 0,
      'no-magic-numbers': 0,
    },
  },
]

export default config
