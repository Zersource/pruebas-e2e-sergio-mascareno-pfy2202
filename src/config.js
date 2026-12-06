// Ruta base del sitio ('/' por defecto).
// Las dos APIs simuladas viven bajo esa ruta: REST en <base>api/destinos y GraphQL en <base>graphql.
export const BASE = import.meta.env?.BASE_URL ?? '/'
