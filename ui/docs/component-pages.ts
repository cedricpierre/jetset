import { type ComponentName, groups } from './catalog.js'
import * as components from './components/index.js'
import { exampleSources } from './example-sources.js'
import { type ComponentDetails, componentPage } from './pages/component-doc.js'

export const componentDetails = Object.fromEntries(
  groups.flatMap(({ title: category, names }) =>
    names.map((name) => {
      const details: Omit<ComponentDetails, 'name' | 'category' | 'description' | 'sources'> =
        components[name]
      const sources = exampleSources[name]
      if (!details || !sources) throw new Error(`Missing component documentation: ${name}`)
      return [
        name,
        {
          ...details,
          name,
          category,
          description: details.playground.description,
          sources,
        },
      ]
    }),
  ),
) as Record<ComponentName, ComponentDetails>

export const componentPages = Object.fromEntries(
  Object.entries(componentDetails).map(([name, details]) => [name, componentPage(details)]),
)

export function componentSlug(name: string) {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export function componentPath(name: string) {
  return `/docs/components/${componentSlug(name)}`
}
