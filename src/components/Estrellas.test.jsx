// Estrellas de un hotel, con su descripcion accesible.
import { render, screen } from '@testing-library/react'
import Estrellas from './Estrellas'

describe('Estrellas', () => {
  test('describe la cantidad de estrellas y siempre dibuja cinco', () => {
    render(<Estrellas cantidad={3} />)

    expect(screen.getByRole('img', { name: '3 estrellas' })).toHaveTextContent('★★★★★')
  })
})
