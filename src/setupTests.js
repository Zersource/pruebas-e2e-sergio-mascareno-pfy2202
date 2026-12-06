// Configuracion comun a todas las pruebas. Jest la carga antes de cada archivo *.test.
import '@testing-library/jest-dom' // aserciones como toBeInTheDocument()
import { cleanup } from '@testing-library/react'
import { clienteApollo } from './api/graphql'
import { servidor } from './mocks/server'

// Un pedido sin respuesta simulada se rechaza con error: nada sale a una red real.
beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }))

afterEach(async () => {
  cleanup() // desmonta lo que dibujo la prueba
  servidor.resetHandlers() // quita las respuestas de error que haya agregado la prueba
  servidor.events.removeAllListeners()
  await clienteApollo.clearStore() // cada prueba parte con la cache de Apollo vacia
})

afterAll(() => servidor.close())
