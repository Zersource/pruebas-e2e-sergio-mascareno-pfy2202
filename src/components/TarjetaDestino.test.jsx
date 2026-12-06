// Tarjeta de un destino: datos que muestra y enlace a su detalle.
import { screen } from '@testing-library/react'
import { destinos } from '../mocks/datos'
import { renderizarConRouter } from '../utilidadesPrueba'
import TarjetaDestino from './TarjetaDestino'

const cusco = destinos[0]

describe('TarjetaDestino', () => {
  test('muestra nombre, pais, actividades y el enlace a sus vuelos y hoteles', () => {
    renderizarConRouter(<TarjetaDestino destino={cusco} tono={18} />)

    expect(screen.getByRole('heading', { name: 'Cusco' })).toBeInTheDocument()
    expect(screen.getByText('Perú')).toBeInTheDocument()
    cusco.actividades.forEach((actividad) => expect(screen.getByText(actividad)).toBeInTheDocument())
    expect(screen.getByRole('link', { name: 'Ver vuelos y hoteles de Cusco' })).toHaveAttribute('href', '/destinos/cusco')
  })
})
