// Integracion con la API GraphQL (consulta OpcionesDeViaje) usando el cliente Apollo real.
// Las respuestas las entrega MSW.
import { destinos, opcionesPorDestino } from '../mocks/datos'
import { registrarPedidos } from '../utilidadesPrueba'
import { OPCIONES_DE_VIAJE, clienteApollo } from './graphql'

const consultar = (destinoId) => clienteApollo.query({ query: OPCIONES_DE_VIAJE, variables: { destinoId } })

describe('Consulta OpcionesDeViaje', () => {
  test.each(destinos.map((d) => d.id))('entrega los vuelos y hoteles de %s', async (destinoId) => {
    const { data } = await consultar(destinoId)

    expect(data.vuelos.map((v) => v.id)).toEqual(opcionesPorDestino[destinoId].vuelos.map((v) => v.id))
    expect(data.hoteles.map((h) => h.id)).toEqual(opcionesPorDestino[destinoId].hoteles.map((h) => h.id))
  })

  test('trae precios, fechas y disponibilidad', async () => {
    const { data } = await consultar('cusco')

    expect(data.vuelos[0]).toMatchObject({
      aerolinea: 'Andes Air',
      precio: 289000,
      fechaSalida: '2027-02-10',
      fechaRegreso: '2027-02-17',
      asientosDisponibles: 14,
    })
    data.hoteles.forEach((hotel) => {
      expect(hotel.precioPorNoche).toBeGreaterThan(0)
      expect(hotel.fechaHasta > hotel.fechaDesde).toBe(true)
      expect(hotel.habitacionesDisponibles).toBeGreaterThanOrEqual(0)
    })
  })

  test('un destino inexistente devuelve el error de la API GraphQL', async () => {
    await expect(consultar('atlantida')).rejects.toMatchObject({
      graphQLErrors: [expect.objectContaining({ message: 'El destino "atlantida" no existe.' })],
    })
  })

  test('la segunda consulta al mismo destino sale de la cache de Apollo', async () => {
    const pedidos = registrarPedidos()

    await consultar('roma')
    await consultar('roma')

    expect(pedidos).toEqual(['POST /graphql'])
  })
})
