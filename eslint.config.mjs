// Linting con ESLint: reglas recomendadas de JavaScript, reglas de los hooks de React
// y los nombres globales propios de cada entorno (navegador, Node, Jest y Cypress).
import js from '@eslint/js'
import reactHooks from 'eslint-plugin-react-hooks'
import cypress from 'eslint-plugin-cypress'
import globals from 'globals'

export default [
  // Carpetas generadas y el archivo que crea MSW
  { ignores: ['dist/', 'coverage/', 'public/mockServiceWorker.js'] },

  js.configs.recommended,

  // Aplicacion (se ejecuta en el navegador)
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },

  // Pruebas unitarias y de integracion, y su codigo de apoyo
  {
    files: ['src/**/*.test.{js,jsx}', 'src/setupTests.js', 'src/utilidadesPrueba.jsx', 'src/mocks/server.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.jest, ...globals.node } },
  },

  // Pruebas E2E
  { ...cypress.configs.recommended, files: ['cypress/**/*.js'] },

  // Archivos de configuracion (se ejecutan en Node)
  {
    files: ['cypress.config.js', 'babel.config.cjs'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['*.mjs'],
    languageOptions: { sourceType: 'module', globals: globals.node },
  },
]
