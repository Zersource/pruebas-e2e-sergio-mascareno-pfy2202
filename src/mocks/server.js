// Servidor simulado para las pruebas (Jest). Usa los MISMOS handlers que el navegador (browser.js),
// asi las dos integraciones con el backend, REST y GraphQL, responden con MSW tambien en las pruebas.
import { setupServer } from 'msw/node'
import { crearHandlers } from './handlers.js'
import { BASE } from '../config.js'

export const servidor = setupServer(...crearHandlers(BASE, { esperaRest: 0, esperaGraphql: 0 }))
