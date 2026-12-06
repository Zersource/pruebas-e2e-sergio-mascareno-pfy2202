// Mensaje de error: contenido y acciones (reintentar y volver a los destinos).
import { screen } from '@testing-library/react'
import { renderizarConRouter } from '../utilidadesPrueba'
import MensajeError from './MensajeError'

describe('MensajeError', () => {
  test('muestra el titulo y el mensaje como alerta, sin acciones por defecto', () => {
    renderizarConRouter(<MensajeError titulo="Algo fallo" mensaje="Detalle del problema" />)

    expect(screen.getByRole('alert')).toHaveTextContent('Detalle del problema')
    expect(screen.getByRole('heading', { name: 'Algo fallo' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  test('al presionar "Reintentar" llama a la funcion recibida', async () => {
    const onReintentar = jest.fn()
    const { usuario } = renderizarConRouter(<MensajeError titulo="Error" mensaje="x" onReintentar={onReintentar} />)

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(onReintentar).toHaveBeenCalledTimes(1)
  })

  test('puede ofrecer volver a la lista de destinos', () => {
    renderizarConRouter(<MensajeError titulo="Error" mensaje="x" volverADestinos />)

    expect(screen.getByRole('link', { name: 'Ver todos los destinos' })).toHaveAttribute('href', '/destinos')
  })
})
