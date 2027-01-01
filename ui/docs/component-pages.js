import { groups } from './catalog.js'
import * as components from './components/index.js'
import { componentPage } from './pages/component-doc.js'

export const componentDetails = Object.fromEntries(
  groups.flatMap(({ title: category, names }) =>
    names.map((name) => {
      const details = components[name]
      if (!details) throw new Error(`Missing component documentation: ${name}`)
      return [
        name,
        {
          ...details,
          name,
          category,
          description: details.playground.description,
        },
      ]
    }),
  ),
)

export const componentPages = Object.fromEntries(
  Object.entries(componentDetails).map(([name, details]) => [name, componentPage(details)]),
)

export function componentSlug(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export function componentPath(name) {
  return `/docs/components/${componentSlug(name)}`
}
