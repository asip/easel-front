import withNuxt from './.nuxt/eslint.config.mjs'
import oxlint from 'eslint-plugin-oxlint'

export default withNuxt(
  ...oxlint.configs['flat/recommended'],
  {
    rules: {},
  },
  {
    files: ['**/*.ts'],
    rules: {},
  },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/no-v-html': 0,
      'vue/multi-word-component-names': 0,
    },
  },
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
)
