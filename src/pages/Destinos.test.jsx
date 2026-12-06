// Pagina de destinos: flujo de datos desde la API REST simulada hasta la pantalla.
import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { destinos } from '../mocks/datos'
import { servidor } from '../mocks/server'
import { renderizarApp } from '../utilidadesPrueba'

describe('Pagina Destinos', () => {
  test('muestra el mensaje de carga y despues los 6 destinos', async () => {
    renderizarApp('/destinos')

    expect(screen.getByRole('status')).toHaveTextContent('Cargando destinos...')

    expect(await screen.findByRole('heading', { name: 'Cusco' })).toBeInTheDocument()
    destinos.forEach((d) => expect(screen.getByRole('heading', { level: 2, name: d.nombre })).toBeInTheDocument())
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  test('si el servidor falla muestra el error y "Reintentar" recupera la lista', async () => {
    servidor.use(http.get('/api/destinos', () => new HttpResponse(null, { status: 500 }), { once: true }))
    const { usuario } = renderizarApp('/destinos')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('No pudimos cargar los destinos')
    expect(alerta).toHaveTextContent('El servidor tuvo un problema. Intenta de nuevo.')

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('heading', { name: 'Roma' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('sin conexion avisa que revise la red', async () => {
    servidor.use(http.get('/api/destinos', () => HttpResponse.error()))
    renderizarApp('/destinos')

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar con el servidor. Revisa tu conexión.')
  })
})
