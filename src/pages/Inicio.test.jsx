// Pagina de inicio: no pide datos al backend.
import { screen } from '@testing-library/react'
import { renderizarApp } from '../utilidadesPrueba'

describe('Pagina de inicio', () => {
  test('presenta la agencia y explica como funciona', () => {
    renderizarApp('/')

    expect(screen.getByRole('heading', { level: 1, name: 'Planifica tu próximo viaje' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cómo funciona' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute('href', '/destinos')
  })
})
