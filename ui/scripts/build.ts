import { fileURLToPath } from 'node:url'

const framework = /(?:^|\/)dist\/index\.js$/

// Reading example metadata in Bun must also work before the core build finishes.
Bun.plugin({
  name: 'Jetset source for example capture',
  setup(build) {
    build.onResolve({ filter: framework }, () => ({
      path: fileURLToPath(new URL('../../packages/index.ts', import.meta.url)),
    }))
  },
})

const { exampleSources } = await import('../docs/example-sources.js')

const outdir = 'ui/dist'
const { outputs } = await Bun.build({
  entrypoints: ['ui/main.ts', 'ui/components/index.ts', 'ui/studio-app.ts', 'ui/app.config.ts'],
  outdir,
  target: 'browser',
  splitting: true,
  naming: { entry: '[name].[ext]', chunk: 'chunk-[hash].[ext]' },
  plugins: [
    {
      name: 'Jetset UI browser modules',
      setup(build) {
        build.onResolve({ filter: framework }, () => ({
          path: '../../dist/index.js',
          external: true,
        }))
        build.onResolve({ filter: /\/vendor\/highlight\.js$/ }, () => ({
          path: '../vendor/highlight.js',
          external: true,
        }))
        build.onLoad({ filter: /\/ui\/docs\/example-sources\.ts$/ }, () => ({
          contents: `export const exampleSources = ${JSON.stringify(exampleSources)}`,
          loader: 'js',
        }))
      },
    },
  ],
})

const written = new Set(outputs.map(({ path }) => path))
for (const path of new Bun.Glob('chunk-*.js').scanSync({ cwd: outdir, absolute: true })) {
  if (!written.has(path)) await Bun.file(path).delete()
}
console.log(`Built ${outputs.length} Jetset UI modules in ${outdir}/`)
