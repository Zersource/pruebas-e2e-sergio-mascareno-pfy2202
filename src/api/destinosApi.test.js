// Integracion con la API REST (GET api/destinos). Las respuestas las entrega MSW.
import { http, HttpResponse, delay } from 'msw'
import { destinos } from '../mocks/datos'
import { servidor } from '../mocks/server'
import { ErrorApi, listarDestinos } from './destinosApi'

const RUTA = '/api/destinos'
const responder = (resolver) => servidor.use(http.get(RUTA, resolver))

describe('listarDestinos: respuesta correcta', () => {
  test('entrega los 6 destinos con pais y actividades populares', async () => {
    const lista = await listarDestinos()

    expect(lista).toEqual(destinos)
    expect(lista).toHaveLength(6)
    lista.forEach((destino) => {
      expect(destino.pais).toBeTruthy()
      expect(destino.actividades).toHaveLength(3)
    })
  })
})

describe('listarDestinos: fallas del backend', () => {
  afterEach(() => jest.useRealTimers())

  test('un error 500 se informa como problema del servidor', async () => {
    responder(() => new HttpResponse(null, { status: 500 }))

    await expect(listarDestinos()).rejects.toMatchObject({
      tipo: 'http',
      estado: 500,
      message: 'El servidor tuvo un problema. Intenta de nuevo.',
    })
  })

  test('un error 404 informa que no se encontraron los destinos', async () => {
    responder(() => new HttpResponse(null, { status: 404 }))

    await expect(listarDestinos()).rejects.toMatchObject({ tipo: 'http', estado: 404, message: 'No se encontraron los destinos.' })
  })

  test('una respuesta que no es JSON se informa como ilegible', async () => {
    responder(() => HttpResponse.html('<h1>hola</h1>'))

    await expect(listarDestinos()).rejects.toMatchObject({ tipo: 'formato' })
  })

  test('un JSON que no es una lista tambien se rechaza', async () => {
    responder(() => HttpResponse.json({ destinos: [] }))

    await expect(listarDestinos()).rejects.toMatchObject({ tipo: 'formato' })
  })

  test('una falla de red se informa como falla de conexion', async () => {
    responder(() => HttpResponse.error())

    await expect(listarDestinos()).rejects.toMatchObject({ tipo: 'red' })
  })

  test('si el servidor no responde en 8 segundos, avisa que tardo demasiado', async () => {
    // Reloj simulado de Jest: la prueba no espera los 8 segundos reales.
    jest.useFakeTimers({ doNotFake: ['nextTick', 'queueMicrotask', 'setImmediate'] })
    responder(async () => {
      await delay('infinite')
    })

    const verificacion = expect(listarDestinos()).rejects.toMatchObject({ tipo: 'tiempo' })
    await jest.advanceTimersByTimeAsync(8000)
    await verificacion
  })

  test('si la pantalla cancela el pedido, no se convierte en un error de la API', async () => {
    const control = new AbortController()
    const pedido = listarDestinos({ signal: control.signal })
    control.abort()

    const falla = await pedido.catch((error) => error)
    expect(falla.name).toBe('AbortError')
    expect(falla).not.toBeInstanceOf(ErrorApi)
  })
})
