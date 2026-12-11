[![Build](https://github.com/netlify/eslint-config-node/workflows/Build/badge.svg)](https://github.com/netlify/node-eslint-config/actions)
[![Node](https://img.shields.io/node/v/@netlify/eslint-config-node.svg?logo=node.js)](https://www.npmjs.com/package/@netlify/node-eslint-config)

Linting and formatting configuration shared by Netlify Node.js repositories:

- [ESLint](https://eslint.org/)
- [Prettier](https://prettier.io/)
- [Editorconfig](https://editorconfig.org/)
- `.gitattributes`

## How to add to a new Node.js repository

If you're creating a new repository, you can use the
[following GitHub template](https://github.com/netlify/node-template). Otherwise, please follow those steps:

- Install `@eslint/compat` as a development dependency. Its `includeIgnoreFile()` makes ESLint ignore the files listed
  in the `.gitignore`.
- Add an `eslint.config.mjs` file to the root of the project. Individual rules can be tweaked for the specific project by
  adding more configuration objects.

```js
import { fileURLToPath } from 'node:url'

import { includeIgnoreFile } from '@eslint/compat'

import { configs } from '@netlify/eslint-config-node'

const gitignorePath = fileURLToPath(new URL('.gitignore', import.meta.url))

const config = [
  // Do not lint files ignored by Git
  includeIgnoreFile(gitignorePath),
  // Other files which should not be linted
  { ignores: ['test/fixtures/'] },
  // Use `configs.recommended` if the repository is not using pure ES modules
  ...configs.esm,
  {
    rules: {},
  },
]

export default config
```

- Add the following `.prettierrc.json` to the root of the project:

```json
"@netlify/eslint-config-node/.prettierrc.json"
```

- Copy the `commitlint.config.cjs`, `.editorconfig` and `.gitattributes` files to the root of the project.
- Add the following scripts to the `package.json`. ESLint lints every file matched by `eslint.config.mjs`, except the
  ones ignored there. Please replace the Prettier globbing expressions to match the files where the source
  JavaScript/Markdown/HTML/JSON/YAML files are located. `npm run format` should also be run during `npm test` and
  `npm run format:ci` during CI
  ([example](https://github.com/netlify/cli/blob/main/.github/workflows/main.yml)).

```json
{
  "scripts": {
    "format": "run-s format:check-fix:*",
    "format:ci": "run-s format:check:*",
    "format:check-fix:lint": "run-e format:check:lint format:fix:lint",
    "format:check:lint": "eslint --cache --format=codeframe --max-warnings=0 .",
    "format:fix:lint": "eslint --cache --format=codeframe --max-warnings=0 . --fix",
    "format:check-fix:prettier": "run-e format:check:prettier format:fix:prettier",
    "format:check:prettier": "prettier --check --ignore-path .gitignore --loglevel=warn \"{src,scripts,tests,.github}/**/*.{cjs,mjs,js,md,yml,json,html}\" \"*.{cjs,mjs,js,yml,json,html}\" \".*.{cjs,mjs,js,yml,json,html}\" \"!package-lock.json\"",
    "format:fix:prettier": "prettier --write --ignore-path .gitignore --loglevel=warn \"{src,scripts,tests,.github}/**/*.{cjs,mjs,js,md,yml,json,html}\" \"*.{cjs,mjs,js,yml,json,html}\" \".*.{cjs,mjs,js,yml,json,html}\" \"!package-lock.json\""
  }
}
```

- Add `.eslintcache` to the `.gitignore`
