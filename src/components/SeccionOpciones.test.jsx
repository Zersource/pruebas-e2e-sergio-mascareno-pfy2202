// Bloque de vuelos u hoteles: con elementos y vacio.
import { render, screen } from '@testing-library/react'
import SeccionOpciones from './SeccionOpciones'

describe('SeccionOpciones', () => {
  test('con elementos muestra el contador y la lista', () => {
    render(
      <SeccionOpciones id="vuelos" titulo="Vuelos" cantidad={2} vacio="Sin vuelos">
        <li>Uno</li>
        <li>Dos</li>
      </SeccionOpciones>,
    )

    expect(screen.getByRole('region', { name: 'Vuelos (2)' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.queryByText('Sin vuelos')).not.toBeInTheDocument()
  })

  test('sin elementos muestra el mensaje de lista vacia', () => {
    render(<SeccionOpciones id="vuelos" titulo="Vuelos" cantidad={0} vacio="Sin vuelos" />)

    expect(screen.getByText('Sin vuelos')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
