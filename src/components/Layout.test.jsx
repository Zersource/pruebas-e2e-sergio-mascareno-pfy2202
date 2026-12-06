// Estructura comun de las paginas: el menu principal.
import { screen } from '@testing-library/react'
import { renderizarApp } from '../utilidadesPrueba'

describe('Layout', () => {
  test('el menu marca la pagina actual', async () => {
    const { usuario } = renderizarApp('/')
    const enlace = (name) => screen.getByRole('link', { name })

    expect(enlace('Inicio')).toHaveAttribute('aria-current', 'page')

    await usuario.click(enlace('Destinos'))

    expect(await screen.findByRole('heading', { name: 'Destinos disponibles' })).toBeInTheDocument()
    expect(enlace('Destinos')).toHaveAttribute('aria-current', 'page')
    expect(enlace('Inicio')).not.toHaveAttribute('aria-current')
  })
})
