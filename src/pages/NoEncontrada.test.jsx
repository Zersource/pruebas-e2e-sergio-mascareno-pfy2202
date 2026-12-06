// Pagina para direcciones que no existen.
import { screen } from '@testing-library/react'
import { renderizarApp } from '../utilidadesPrueba'

describe('Pagina no encontrada', () => {
  test('una direccion desconocida lo informa y permite volver al inicio', async () => {
    const { usuario } = renderizarApp('/no-existe')

    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
    await usuario.click(screen.getByRole('link', { name: 'Volver al inicio' }))

    expect(screen.getByRole('heading', { name: 'Planifica tu próximo viaje' })).toBeInTheDocument()
  })
})
