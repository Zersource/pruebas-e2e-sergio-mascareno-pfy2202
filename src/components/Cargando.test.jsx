// Mensaje de carga que se muestra mientras llega la respuesta del backend.
import { render, screen } from '@testing-library/react'
import Cargando from './Cargando'

describe('Cargando', () => {
  test('anuncia el mensaje con el rol "status"', () => {
    render(<Cargando mensaje="Cargando destinos..." />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando destinos...')
  })
})
