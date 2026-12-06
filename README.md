# Viajes Rumbo Sur - Pruebas unitarias y E2E

Semana 7, actividad formativa individual "Garantizando la calidad en componentes frontend". Desarrollo Frontend II (PFY2202), Duoc UC.
Autor: Sergio Mascareño Luna.

Repositorio: https://github.com/Zersource/pruebas-e2e-sergio-mascareno-pfy2202

## Descripción

Es la aplicación de agencia de viajes de las entregas anteriores (React 19, Vite y React Router 6). La calidad se controla con:

- **Pruebas unitarias e integradas** con **Jest** y **React Testing Library**.
- **MSW** respondiendo todas las llamadas al backend (REST y GraphQL).
- **Pruebas E2E** con **Cypress**.
- **Linting** con **ESLint**.

## Cómo ejecutarlo

Requiere Node.js 20.19 o superior.

```bash
npm install               # instala las dependencias, incluido Cypress
npm start                 # abre la aplicación en http://localhost:5173
npm test                  # pruebas unitarias e integradas
npm run test:coverage     # las mismas pruebas, con la cobertura
npm run lint              # revisión del código con ESLint
npm run test:e2e          # levanta la aplicación y ejecuta las pruebas E2E
```

Para ver las pruebas E2E ejecutándose en el navegador se usan dos terminales:

```bash
npm start                 # terminal 1: la aplicación
npm run cy:open           # terminal 2: Cypress; elegir "E2E Testing", un navegador y agencia-viajes.cy.js
```

El puerto 5173 debe estar libre.

## Pruebas E2E con Cypress

Están en `cypress/e2e/agencia-viajes.cy.js`: **4 pruebas**, una por cada flujo principal. Recorren la aplicación real en el navegador, con los datos que entrega MSW.

| Flujo | Qué hace la persona | Qué se comprueba |
|---|---|---|
| 1. Explorar los destinos | Entra al inicio, pulsa "Explorar destinos" y vuelve con el menú | Llegan los 6 destinos (REST) con su país y actividades; la navegación funciona |
| 2. Revisar un destino | Va a "Destinos" desde el menú, elige Cusco y regresa a la lista | Dirección y título de la pestaña, actividades, 3 vuelos y 3 hoteles (GraphQL) con precio y disponibilidad |
| 3. Filtrar por disponibilidad | Marca y desmarca "Mostrar solo opciones con disponibilidad" | Las opciones agotadas desaparecen y vuelven |
| 4. Recuperarse de errores | Abre un destino y una dirección que no existen | Mensaje de error y salida hacia la lista de destinos o al inicio |

Configuración: `cypress.config.js` (dirección de la aplicación y tiempo de espera) y `cypress/support/e2e.js`.

## Cobertura de las pruebas unitarias e integradas

19 archivos de prueba, **58 pruebas**.

| Cobertura total | Sentencias (Stmts) | Funciones (Funcs) | Líneas (Lines) | Ramas (Branch) |
|---|---|---|---|---|
| Mínimo exigido | 60 % | 60 % | 60 % | no se exige |
| **Obtenida** | **99.24 %** | **100 %** | **99.09 %** | **93.93 %** |

El mínimo de 60 % está configurado en Jest (`coverageThreshold`): si la cobertura baja de ahí, `npm run test:coverage` falla. El reporte navegable queda en `coverage/lcov-report/index.html`.

### Qué se deja fuera de la medición

| Excluido | Motivo |
|---|---|
| `src/main.jsx` | Punto de entrada: arranca el Service Worker en el navegador y dibuja la aplicación |
| `src/mocks/` | Backend simulado, no es parte del frontend que se evalúa |
| `src/setupTests.js`, `src/utilidadesPrueba.jsx` | Código de apoyo de las propias pruebas |

Contando también `main.jsx` y `src/mocks/`, la cobertura es 80.55 % en sentencias, 86.2 % en funciones y 79.87 % en líneas: igual sobre el mínimo.

## Integraciones con el backend simuladas con MSW

| Integración | Pedido | Se usa en |
|---|---|---|
| API REST | `GET api/destinos` | Lista y detalle de destinos (`fetch`) |
| API GraphQL | `POST graphql`, consulta `OpcionesDeViaje` | Vuelos y hoteles de un destino (Apollo Client) |

- Los handlers están en `src/mocks/handlers.js`. El navegador (`browser.js`, que es el que usan las pruebas E2E) y Jest (`server.js`) usan **los mismos**.
- En Jest, para probar errores, cada prueba reemplaza una respuesta con `servidor.use(...)`: error 500 y 404, respuesta ilegible, falla de red, servidor que no responde y errores de GraphQL.
- El servidor de pruebas usa `onUnhandledRequest: 'error'`: un pedido sin respuesta simulada se rechaza y no sale a una red real.

## Organización de las pruebas unitarias e integradas

Hay un archivo de prueba por cada componente, página, hook y módulo probado, junto al código que prueba. Los nombres de las pruebas dicen el comportamiento que se espera.

| Archivo (en `src/`) | Pruebas | Qué verifica |
|---|---|---|
| `utils/formato.test.js` | 7 | Precio en pesos chilenos, fechas y estados de disponibilidad (casos límite) |
| `api/destinosApi.test.js` | 8 | API REST: respuesta correcta, 500, 404, respuesta ilegible, falla de red, tiempo agotado y pedido cancelado |
| `api/graphql.test.js` | 9 | API GraphQL: vuelos y hoteles de los 6 destinos, precios y fechas, error y caché de Apollo |
| `components/Cargando.test.jsx` | 1 | Mensaje de carga |
| `components/MensajeError.test.jsx` | 3 | Error, botón "Reintentar" y enlace a los destinos |
| `components/Disponibilidad.test.jsx` | 1 | Etiqueta de disponibilidad |
| `components/Estrellas.test.jsx` | 1 | Estrellas del hotel |
| `components/SeccionOpciones.test.jsx` | 2 | Lista con elementos y lista vacía |
| `components/TarjetaDestino.test.jsx` | 1 | Datos del destino y enlace a su detalle |
| `components/TarjetaVuelo.test.jsx` | 2 | Datos del vuelo y estado "Agotado" |
| `components/TarjetaHotel.test.jsx` | 2 | Datos del hotel y estado "Agotado" |
| `components/Layout.test.jsx` | 1 | El menú marca la página actual |
| `context/DestinosContext.test.jsx` | 4 | Estado compartido: carga, error, reintento y cancelación |
| `hooks/useTitulo.test.js` | 2 | Título de la pestaña |
| `pages/Inicio.test.jsx` | 1 | Página de inicio |
| `pages/NoEncontrada.test.jsx` | 1 | Dirección que no existe y vuelta al inicio |
| `pages/Destinos.test.jsx` | 3 | Flujo REST hasta la pantalla: carga, lista, error y reintento |
| `pages/DestinoDetalle.test.jsx` | 7 | Componente más complejo: REST + GraphQL, filtro de disponibilidad, destino inexistente y errores |
| `App.test.jsx` | 2 | Integración: estructura y recorrido completo de la aplicación |

Los componentes se prueban como los usa una persona: se buscan por rol, nombre y texto (`getByRole`, `findByText`) y las interacciones se hacen con `@testing-library/user-event`.

## Configuración de Jest

| Dónde | Para qué |
|---|---|
| `package.json`, bloque `jest` | Entorno, cobertura y mínimo de 60 % |
| `jest-fixed-jsdom` | Entorno de navegador simulado que conserva `fetch` de Node, necesario para MSW |
| `babel.config.cjs` | Permite a Jest leer JSX. También reemplaza `import.meta.env` de Vite, que Jest no entiende |
| `transformIgnorePatterns` | Convierte tres librerías que usa MSW y que vienen en formato de módulos ES |
| `src/setupTests.js` | Enciende MSW y, después de cada prueba, limpia la pantalla, las respuestas simuladas y la caché de Apollo |
| `src/utilidadesPrueba.jsx` | Funciones para dibujar la aplicación en una ruta y contar pedidos |

La guía usa `create-react-app`. Este proyecto venía hecho con Vite, así que Jest se configuró directamente sobre él.

## Linting con ESLint

`npm run lint` revisa la aplicación, las pruebas y los archivos de configuración, y no admite advertencias. La configuración está en `eslint.config.mjs`:

- Reglas recomendadas de JavaScript (por ejemplo, variables sin usar o no definidas).
- Reglas de los hooks de React (`rules-of-hooks` y `exhaustive-deps`).
- Reglas recomendadas de Cypress para las pruebas E2E.

## Cómo se cubre cada criterio de la pauta

| Criterio | Qué se hizo |
|---|---|
| 1. Implementación y utilización de Jest | Jest configurado y ejecutado con `npm test`; pruebas unitarias e integradas, funciones simuladas, reloj simulado y cobertura con mínimo exigido |
| 2. Implementación y utilización de RTL | Interacciones (clics, filtro, navegación, reintentos) y flujos de datos REST y GraphQL en páginas y en la aplicación completa |
| 3. Pruebas unitarias para lograr cobertura del código | Sobre el 90 % en sentencias, funciones y líneas, con un archivo de prueba por módulo y documentadas en este archivo |
| 4. Implementación y utilización de Cypress | Cypress configurado, con comandos para ejecutarlo con y sin interfaz |
| 5. Creación de pruebas E2E | 4 pruebas sobre los flujos principales de la aplicación |

## Estructura

```
cypress.config.js
cypress/
  e2e/          agencia-viajes.cy.js (pruebas E2E)
  support/      e2e.js
eslint.config.mjs
babel.config.cjs
src/
  api/          clientes REST y GraphQL, con sus pruebas
  components/   componentes reutilizables, con sus pruebas
  context/      estado de los destinos, con su prueba
  hooks/        useTitulo, con su prueba
  mocks/        datos.js, handlers.js, browser.js y server.js (MSW)
  pages/        páginas, con sus pruebas
  routes/       rutas con React Router
  utils/        formato, con su prueba
  App.jsx, App.test.jsx, main.jsx, setupTests.js, utilidadesPrueba.jsx
```
