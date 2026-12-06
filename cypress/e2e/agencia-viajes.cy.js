// Pruebas E2E de la agencia de viajes: cuatro flujos principales hechos como los haria una persona.
// Los datos llegan desde el backend simulado con MSW (REST para destinos, GraphQL para vuelos y hoteles).

// Opciones que se ven en una seccion de la pagina de un destino ('vuelos' u 'hoteles')
const opciones = (seccion) => cy.get(`section[aria-labelledby="${seccion}"] .lista-opciones > li`)

const menu = () => cy.get('nav[aria-label="Menú principal"]')

describe('Viajes Rumbo Sur - Pruebas E2E con MSW', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('Flujo 1: desde el inicio explora los destinos y vuelve con el menú', () => {
    cy.contains('h1', 'Planifica tu próximo viaje').should('be.visible')
    cy.contains('a', 'Explorar destinos').click()

    cy.location('hash').should('eq', '#/destinos')
    cy.contains('h1', 'Destinos disponibles').should('be.visible')
    cy.get('.grilla > li').should('have.length', 6)
    cy.contains('.tarjeta-destino', 'Cusco').should('contain', 'Perú').and('contain', 'Visitar Machu Picchu')
    cy.contains('.tarjeta-destino', 'Roma').should('contain', 'Italia')

    menu().contains('a', 'Inicio').click()
    cy.contains('h1', 'Planifica tu próximo viaje').should('be.visible')
  })

  it('Flujo 2: selecciona un destino y revisa sus vuelos y hoteles', () => {
    menu().contains('a', 'Destinos').click()
    cy.get('a[aria-label="Ver vuelos y hoteles de Cusco"]').click()

    cy.location('hash').should('eq', '#/destinos/cusco')
    cy.title().should('eq', 'Cusco | Viajes Rumbo Sur')
    cy.contains('h1', 'Cusco').should('be.visible')
    cy.contains('Visitar Machu Picchu').should('be.visible')

    opciones('vuelos').should('have.length', 3)
    opciones('vuelos').first().should('contain', 'Andes Air').and('contain', '$289.000').and('contain', 'Disponible (14 asientos)')

    opciones('hoteles').should('have.length', 3)
    opciones('hoteles').first().should('contain', 'Hotel Plaza Inca').and('contain', '$78.000').and('contain', 'por noche')

    cy.contains('a', 'Todos los destinos').click()
    cy.contains('h1', 'Destinos disponibles').should('be.visible')
  })

  it('Flujo 3: filtra las opciones que tienen disponibilidad', () => {
    menu().contains('a', 'Destinos').click()
    cy.get('a[aria-label="Ver vuelos y hoteles de Cusco"]').click()
    opciones('vuelos').should('have.length', 3)
    cy.contains('Agotado').should('exist')

    cy.contains('label', 'Mostrar solo opciones con disponibilidad').find('input').check()

    opciones('vuelos').should('have.length', 2)
    opciones('hoteles').should('have.length', 2)
    cy.contains('Pacífico Jet').should('not.exist')
    cy.contains('Posada Qosqo').should('not.exist')
    cy.contains('Agotado').should('not.exist')

    cy.contains('label', 'Mostrar solo opciones con disponibilidad').find('input').uncheck()

    opciones('vuelos').should('have.length', 3)
    opciones('hoteles').should('have.length', 3)
    cy.contains('Posada Qosqo').should('be.visible')
  })

  it('Flujo 4: se recupera de un destino y de una dirección que no existen', () => {
    // Destino inexistente: la aplicacion lo informa y ofrece volver a la lista
    cy.visit('/#/destinos/atlantida')
    cy.get('[role="alert"]').should('contain', 'Destino no encontrado').and('contain', 'atlantida')
    cy.contains('a', 'Ver todos los destinos').click()
    cy.get('.grilla > li').should('have.length', 6)

    // Direccion inexistente: pagina de "no encontrada" con salida al inicio
    cy.visit('/#/pagina-que-no-existe')
    cy.contains('h1', 'Página no encontrada').should('be.visible')
    cy.contains('a', 'Volver al inicio').click()
    cy.contains('h1', 'Planifica tu próximo viaje').should('be.visible')
  })
})
