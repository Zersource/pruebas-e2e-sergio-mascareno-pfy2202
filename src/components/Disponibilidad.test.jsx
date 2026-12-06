// Etiqueta de disponibilidad segun el estado que recibe.
import { render, screen } from '@testing-library/react'
import Disponibilidad from './Disponibilidad'

describe('Disponibilidad', () => {
  test('muestra el texto del estado y aplica su estilo', () => {
    render(<Disponibilidad estado={{ clase: 'pocos', texto: 'Quedan 2 asientos' }} />)

    expect(screen.getByText('Quedan 2 asientos')).toHaveClass('etiqueta', 'etiqueta-pocos')
  })
})
