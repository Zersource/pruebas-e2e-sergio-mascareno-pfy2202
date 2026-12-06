// Pagina de un destino: el componente mas complejo. Combina la API REST (el destino) con la
// API GraphQL (vuelos y hoteles), ambas simuladas con MSW.
import { screen, within } from '@testing-library/react'
import { graphql, http, HttpResponse } from 'msw'
import { opcionesPorDestino } from '../mocks/datos'
import { servidor } from '../mocks/server'
import { registrarPedidos, renderizarApp } from '../utilidadesPrueba'

const api = graphql.link('/graphql')
// Reemplaza la respuesta GraphQL solo dentro de la prueba que la usa.
const responderOpciones = (resolver, opciones) => servidor.use(api.query('OpcionesDeViaje', resolver, opciones))

const seccion = (nombre) => screen.getByRole('region', { name: new RegExp(`^${nombre}`) })
const titulos = (nombre) => within(seccion(nombre)).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
const filtro = () => screen.getByRole('checkbox', { name: 'Mostrar solo opciones con disponibilidad' })
const { vuelos, hoteles } = opcionesPorDestino.cusco

describe('Detalle de destino: carga de datos', () => {
  test('carga primero el destino (REST) y luego sus vuelos y hoteles (GraphQL)', async () => {
    const pedidos = registrarPedidos()
    renderizarApp('/destinos/cusco')

    expect(screen.getByRole('status')).toHaveTextContent('Cargando destino...')
    expect(await screen.findByText('Buscando vuelos y hoteles en Cusco...')).toBeInTheDocument()
    expect(await screen.findByRole('region', { name: `Vuelos (${vuelos.length})` })).toBeInTheDocument()

    expect(screen.getByRole('heading', { level: 1, name: 'Cusco' })).toBeInTheDocument()
    expect(screen.getByText('Visitar Machu Picchu')).toBeInTheDocument()
    expect(titulos('Vuelos')).toEqual(vuelos.map((v) => v.aerolinea))
    expect(titulos('Hoteles')).toEqual(hoteles.map((h) => h.nombre))
    expect(pedidos).toEqual(['GET /api/destinos', 'POST /graphql'])
    expect(document.title).toBe('Cusco | Viajes Rumbo Sur')
  })

  test('un destino que no existe lo informa y no consulta GraphQL', async () => {
    const pedidos = registrarPedidos()
    renderizarApp('/destinos/atlantida')

    expect(await screen.findByRole('alert')).toHaveTextContent('No tenemos un destino llamado "atlantida".')
    expect(pedidos).toEqual(['GET /api/destinos'])
  })
})

describe('Detalle de destino: filtro de disponibilidad', () => {
  test('al marcarlo oculta lo agotado y al desmarcarlo lo vuelve a mostrar', async () => {
    const { usuario } = renderizarApp('/destinos/cusco')
    await screen.findByRole('region', { name: /^Vuelos/ })
    const vuelosConCupo = vuelos.filter((v) => v.asientosDisponibles > 0)
    const hotelesConCupo = hoteles.filter((h) => h.habitacionesDisponibles > 0)
    expect(vuelosConCupo.length).toBeLessThan(vuelos.length) // hay algo que filtrar

    await usuario.click(filtro())

    expect(filtro()).toBeChecked()
    expect(titulos('Vuelos')).toEqual(vuelosConCupo.map((v) => v.aerolinea))
    expect(titulos('Hoteles')).toEqual(hotelesConCupo.map((h) => h.nombre))
    expect(screen.queryByText('Agotado')).not.toBeInTheDocument()

    await usuario.click(filtro())

    expect(titulos('Vuelos')).toEqual(vuelos.map((v) => v.aerolinea))
    expect(titulos('Hoteles')).toEqual(hoteles.map((h) => h.nombre))
  })

  test('si todo esta agotado muestra los mensajes de lista vacia', async () => {
    responderOpciones(() =>
      HttpResponse.json({
        data: {
          vuelos: vuelos.map((v) => ({ __typename: 'Vuelo', ...v, asientosDisponibles: 0 })),
          hoteles: hoteles.map((h) => ({ __typename: 'Hotel', ...h, habitacionesDisponibles: 0 })),
        },
      }),
    )
    const { usuario } = renderizarApp('/destinos/cusco')
    await screen.findByRole('region', { name: /^Vuelos/ })

    await usuario.click(filtro())

    expect(screen.getByText('No hay vuelos que cumplan el filtro.')).toBeInTheDocument()
    expect(screen.getByText('No hay hoteles que cumplan el filtro.')).toBeInTheDocument()
  })
})

describe('Detalle de destino: fallas del backend', () => {
  test('un error de GraphQL muestra su mensaje y "Reintentar" carga las opciones', async () => {
    responderOpciones(() => HttpResponse.json({ errors: [{ message: 'Servicio de reservas en mantención.' }] }), { once: true })
    const { usuario } = renderizarApp('/destinos/cusco')

    expect(await screen.findByRole('alert')).toHaveTextContent('Servicio de reservas en mantención.')

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('heading', { name: 'Andes Air' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('si GraphQL no responde por falla de red, lo explica', async () => {
    responderOpciones(() => HttpResponse.error())
    renderizarApp('/destinos/cusco')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo conectar con el servidor de vuelos y hoteles. Intenta de nuevo.',
    )
  })

  test('si falla la API REST, permite reintentar la carga del destino', async () => {
    servidor.use(http.get('/api/destinos', () => new HttpResponse(null, { status: 500 }), { once: true }))
    const { usuario } = renderizarApp('/destinos/cusco')

    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar el destino')

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('heading', { name: 'Andes Air' })).toBeInTheDocument()
  })
})
