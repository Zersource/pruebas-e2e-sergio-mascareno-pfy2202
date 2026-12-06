// Hook que cambia el titulo de la pestaña segun la pagina.
import { renderHook } from '@testing-library/react'
import { useTitulo } from './useTitulo'

describe('useTitulo', () => {
  test('pone el nombre de la pagina en la pestaña y lo actualiza', () => {
    const { rerender } = renderHook(({ titulo }) => useTitulo(titulo), { initialProps: { titulo: 'Destinos' } })
    expect(document.title).toBe('Destinos | Viajes Rumbo Sur')

    rerender({ titulo: 'Cusco' })
    expect(document.title).toBe('Cusco | Viajes Rumbo Sur')
  })

  test('sin nombre deja solo el nombre del sitio', () => {
    renderHook(() => useTitulo(''))

    expect(document.title).toBe('Viajes Rumbo Sur')
  })
})
