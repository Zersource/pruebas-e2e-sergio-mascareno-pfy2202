// Configuracion de las pruebas E2E con Cypress.
// La aplicacion debe estar corriendo en baseUrl ("npm start"), o usar "npm run test:e2e", que la levanta sola.
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    // La primera carga de Vite compila la aplicacion y puede demorar mas que el valor por defecto (4 s).
    defaultCommandTimeout: 10000,
    video: false,
  },
})
