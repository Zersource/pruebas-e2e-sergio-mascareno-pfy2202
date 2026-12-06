// Pruebas integradas: la aplicacion completa (App) recorrida como lo haria una persona.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { registrarPedidos } from './utilidadesPrueba'

const menu = () => screen.getByRole('navigation', { name: 'Menú principal' })

beforeEach(() => {
  window.location.hash = '#/' // App usa HashRouter: cada prueba parte en el inicio
})

describe('Aplicacion completa', () => {
  test('muestra la estructura comun: marca, menu, contenido y pie', () => {
    render(<App />)

    expect(screen.getByRole('link', { name: 'Viajes Rumbo Sur' })).toBeInTheDocument()
    expect(menu()).toHaveTextContent('InicioDestinos')
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Los datos son simulados.')
  })

  test('recorrido: inicio, destinos, vuelos y hoteles, y vuelta a la lista', async () => {
    const usuario = userEvent.setup()
    const pedidos = registrarPedidos()
    render(<App />)

    await usuario.click(screen.getByRole('link', { name: 'Explorar destinos' }))
    await usuario.click(await screen.findByRole('link', { name: 'Ver vuelos y hoteles de Cusco' }))

    expect(await screen.findByRole('heading', { name: 'Andes Air' })).toBeInTheDocument()
    expect(window.location.hash).toBe('#/destinos/cusco')

    await usuario.click(screen.getByRole('link', { name: '← Todos los destinos' }))
    expect(await screen.findByRole('heading', { name: 'Destinos disponibles' })).toBeInTheDocument()

    // Volver al mismo destino no repite pedidos: el contexto guarda los destinos y Apollo las opciones.
    await usuario.click(screen.getByRole('link', { name: 'Ver vuelos y hoteles de Cusco' }))
    expect(await screen.findByRole('heading', { name: 'Andes Air' })).toBeInTheDocument()
    expect(pedidos).toEqual(['GET /api/destinos', 'POST /graphql'])
  })
})
