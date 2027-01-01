import type { ComponentName } from './catalog.js'
import * as components from './components/index.js'

export interface ExampleSources {
  playground: string
  supplementary: readonly string[]
}

// The build captures the factories before the bundler renames their imports.
export const exampleSources: Partial<Record<ComponentName, ExampleSources>> = Object.fromEntries(
  Object.entries(components).map(([name, details]) => [
    name,
    {
      playground: details.playground.create.toString(),
      supplementary:
        'examples' in details ? details.examples.map(({ create }) => create.toString()) : [],
    } satisfies ExampleSources,
  ]),
)
