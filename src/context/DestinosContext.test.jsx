// Estado compartido de los destinos (useState y useEffect), probado con renderHook y MSW.
import { renderHook, waitFor, act } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { servidor } from '../mocks/server'
import { registrarPedidos } from '../utilidadesPrueba'
import { DestinosProvider, useDestinos } from './DestinosContext'

const usarDestinos = () => renderHook(() => useDestinos(), { wrapper: DestinosProvider })

describe('DestinosProvider', () => {
  test('parte cargando y termina con la lista de destinos', async () => {
    const { result } = usarDestinos()

    expect(result.current.estado).toBe('cargando')
    expect(result.current.destinos).toEqual([])

    await waitFor(() => expect(result.current.estado).toBe('listo'))
    expect(result.current.destinos).toHaveLength(6)
    expect(result.current.error).toBeNull()
  })

  test('guarda el error y al reintentar vuelve a pedir los datos', async () => {
    // Solo el primer pedido falla; el segundo lo responde el backend simulado normal.
    servidor.use(http.get('/api/destinos', () => new HttpResponse(null, { status: 500 }), { once: true }))
    const pedidos = registrarPedidos()
    const { result } = usarDestinos()

    await waitFor(() => expect(result.current.estado).toBe('error'))
    expect(result.current.error.estado).toBe(500)

    act(() => result.current.reintentar())

    await waitFor(() => expect(result.current.estado).toBe('listo'))
    expect(result.current.error).toBeNull()
    expect(pedidos).toEqual(['GET /api/destinos', 'GET /api/destinos'])
  })

  test('si se desmonta antes de la respuesta, cancela el pedido', () => {
    const pedir = jest.spyOn(globalThis, 'fetch')
    const { unmount } = usarDestinos()
    const { signal } = pedir.mock.calls[0][1]
    expect(signal.aborted).toBe(false)

    unmount()

    expect(signal.aborted).toBe(true)
  })

  test('useDestinos fuera del proveedor avisa el mal uso', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {}) // error esperado
    expect(() => renderHook(() => useDestinos())).toThrow('useDestinos debe usarse dentro de DestinosProvider')
  })
})
