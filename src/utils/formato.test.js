// Pruebas unitarias de las funciones de formato: entradas conocidas y salida esperada.
import { UNIDAD_ASIENTOS, UNIDAD_HABITACIONES, estadoDisponibilidad, formatearFecha, formatearPrecio } from './formato'

describe('formatearPrecio', () => {
  test('muestra pesos chilenos con separador de miles y sin decimales', () => {
    expect(formatearPrecio(289000)).toBe('$289.000')
  })
})

describe('formatearFecha', () => {
  test('conserva el dia de la fecha recibida (no se corre por la zona horaria)', () => {
    expect(formatearFecha('2027-02-10')).toMatch(/^10 .*2027$/)
    expect(formatearFecha('2027-03-01')).toMatch(/^1 .*2027$/)
  })
})

describe('estadoDisponibilidad', () => {
  test.each([
    [0, 'agotado', 'Agotado'],
    [1, 'pocos', 'Quedan 1 asiento'],
    [5, 'pocos', 'Quedan 5 asientos'],
    [6, 'disponible', 'Disponible (6 asientos)'],
  ])('con %i asientos el estado es "%s"', (cantidad, clase, texto) => {
    expect(estadoDisponibilidad(cantidad, UNIDAD_ASIENTOS)).toEqual({ clase, texto })
  })

  test('usa la unidad de habitaciones para los hoteles', () => {
    expect(estadoDisponibilidad(3, UNIDAD_HABITACIONES).texto).toBe('Quedan 3 habitaciones')
  })
})
