// Tarjeta de un hotel: datos, disponibilidad y estado agotado.
import { render, screen } from '@testing-library/react'
import { opcionesPorDestino } from '../mocks/datos'
import TarjetaHotel from './TarjetaHotel'

const hotel = opcionesPorDestino.cusco.hoteles[0]

describe('TarjetaHotel', () => {
  test('muestra nombre, estrellas, precio por noche y disponibilidad', () => {
    render(<TarjetaHotel hotel={{ ...hotel, estrellas: 4, precioPorNoche: 55000, habitacionesDisponibles: 2 }} />)

    expect(screen.getByRole('heading', { name: hotel.nombre })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '4 estrellas' })).toBeInTheDocument()
    expect(screen.getByText('$55.000')).toBeInTheDocument()
    expect(screen.getByText('por noche')).toBeInTheDocument()
    expect(screen.getByText('Quedan 2 habitaciones')).toBeInTheDocument()
  })

  test('un hotel sin habitaciones se marca como agotado', () => {
    render(<TarjetaHotel hotel={{ ...hotel, habitacionesDisponibles: 0 }} />)

    expect(screen.getByText('Agotado')).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveClass('opcion-agotada')
  })
})
