// Ayudas compartidas por las pruebas.
import { ApolloProvider } from '@apollo/client'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { clienteApollo } from './api/graphql'
import { DestinosProvider } from './context/DestinosContext'
import AppRoutes from './routes/AppRoutes'
import { OPCIONES_ROUTER } from './routes/opcionesRouter'
import { servidor } from './mocks/server'

// Dibuja la aplicacion (rutas, destinos y Apollo reales) partiendo en la direccion indicada.
export function renderizarApp(direccion = '/') {
  const usuario = userEvent.setup()
  const vista = render(
    <ApolloProvider client={clienteApollo}>
      <DestinosProvider>
        <MemoryRouter initialEntries={[direccion]} future={OPCIONES_ROUTER}>
          <AppRoutes />
        </MemoryRouter>
      </DestinosProvider>
    </ApolloProvider>,
  )
  return { usuario, ...vista }
}

// Dibuja un componente suelto que usa enlaces de React Router.
export function renderizarConRouter(elemento, direccion = '/') {
  const usuario = userEvent.setup()
  const vista = render(
    <MemoryRouter initialEntries={[direccion]} future={OPCIONES_ROUTER}>
      {elemento}
    </MemoryRouter>,
  )
  return { usuario, ...vista }
}

// Anota las direcciones que se le piden al servidor simulado (para contar llamadas).
export function registrarPedidos() {
  const pedidos = []
  servidor.events.on('request:start', ({ request }) => pedidos.push(`${request.method} ${new URL(request.url).pathname}`))
  return pedidos
}
