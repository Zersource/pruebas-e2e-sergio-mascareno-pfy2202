// Babel solo lo usa Jest: convierte JSX y los "import" a un formato que Jest entiende.
// La aplicacion la sigue compilando Vite.

// "import.meta.env" es propio de Vite y no existe en Jest. En las pruebas se reemplaza por la
// ruta base de desarrollo ('/'), que es la misma que usa "npm start".
function importMetaDeVite({ types: t }) {
  return {
    visitor: {
      MetaProperty(ruta) {
        const env = t.objectExpression([t.objectProperty(t.identifier('BASE_URL'), t.stringLiteral('/'))])
        ruta.replaceWith(t.objectExpression([t.objectProperty(t.identifier('env'), env)]))
      },
    },
  }
}

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [importMetaDeVite],
}
