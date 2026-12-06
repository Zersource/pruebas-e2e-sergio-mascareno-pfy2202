// Tarjeta de un vuelo: datos, disponibilidad y estado agotado.
import { render, screen } from '@testing-library/react'
import { destinos, opcionesPorDestino } from '../mocks/datos'
import TarjetaVuelo from './TarjetaVuelo'

const cusco = destinos[0]
const vuelo = opcionesPorDestino.cusco.vuelos[0]

describe('TarjetaVuelo', () => {
  test('muestra aerolinea, recorrido, fechas, precio y disponibilidad', () => {
    render(<TarjetaVuelo vuelo={vuelo} destino={cusco} />)

    expect(screen.getByRole('heading', { name: 'Andes Air' })).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('Santiago → Cusco')
    expect(screen.getByText('Salida')).toBeInTheDocument()
    expect(screen.getByText('Regreso')).toBeInTheDocument()
    expect(screen.getByText('$289.000')).toBeInTheDocument()
    expect(screen.getByText('Disponible (14 asientos)')).toBeInTheDocument()
    expect(screen.getByRole('listitem')).not.toHaveClass('opcion-agotada')
  })

  test('un vuelo sin asientos se marca como agotado', () => {
    render(<TarjetaVuelo vuelo={{ ...vuelo, asientosDisponibles: 0 }} destino={cusco} />)

    expect(screen.getByText('Agotado')).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveClass('opcion-agotada')
  })
})
