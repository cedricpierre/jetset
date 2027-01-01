import type { Control, PlaygroundDefinition } from './playground-controls.js'
import type { PlaygroundState } from './playground.js'

// The preview and its code block share the same construction body.
// Example factories use parenthesized parameters and either an expression or a
// block with a final top-level return. Keep that internal wrapper out of the code.
function exampleParts(sourceText: string) {
  const match = sourceText.match(/^\(([^)]*)\)\s*=>[ \t]*([\s\S]+)$/)
  if (!match) throw new Error('Unsupported documentation example')
  const [, parameters = '', body = ''] = match
  const block = body.startsWith('{')
  const lines = (block ? body.slice(1, -1) : body).split('\n')
  if (!lines[0]?.trim()) lines.shift()
  if (!lines.at(-1)?.trim()) lines.pop()
  const indent = Math.min(
    ...lines.filter((line) => line.trim()).map((line) => line.match(/^ */)?.[0].length ?? 0),
  )
  const source = lines.map((line) => line.slice(indent)).join('\n')
  return {
    parameters,
    body: block ? source.replace(/^return /m, 'const example = ') : `const example = ${source}`,
  }
}

function importLine(names: readonly string[], path: string) {
  return `import { ${[...new Set(names)].sort().join(', ')} } from '${path}'`
}

function applicationSource(core: readonly string[], ui: readonly string[], body: string) {
  return [
    importLine(['Application', ...core], '@jetset/jetset'),
    importLine(ui, './dist/index.js'),
    '',
    body,
    '',
    "new Application(example).mount('#app')",
  ].join('\n')
}

export function playgroundSource(
  example: PlaygroundDefinition,
  state: PlaygroundState,
  factory: string,
) {
  const { parameters, body } = exampleParts(factory)
  const entries = Object.entries(example.controls)
  const value = (name: string, control: Control) => {
    const literal = JSON.stringify(state[name]?.value)
    return control.structural ? literal : `reactive(${literal})`
  }
  const declarations = []
  if (parameters.startsWith('{')) {
    const names = parameters
      .slice(1, -1)
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean)
    const rest = names.find((name) => name.startsWith('...'))
    const positional = names.filter((name) => !name.startsWith('...'))
    for (const [name, control] of entries.filter(([name]) => positional.includes(name))) {
      declarations.push(`const ${name} = ${value(name, control)}`)
    }
    if (rest) {
      const options = entries.filter(([name]) => !positional.includes(name))
      declarations.push(objectDeclaration(rest.slice(3), options, value))
    }
  } else if (parameters) {
    declarations.push(objectDeclaration(parameters, entries, value))
  }
  const ui = [...body.matchAll(/\bUI\.(\w+)/g)].flatMap(([, name]) => (name ? [name] : []))
  const source = [declarations.join('\n'), body.replace(/\bUI\./g, '')].filter(Boolean).join('\n\n')
  const core = ['Box', 'reactive'].filter((name) => new RegExp(`\\b${name}\\b`).test(source))
  return applicationSource(core, ui, source)
}

function objectDeclaration(
  name: string,
  entries: [string, Control][],
  value: (name: string, control: Control) => string,
) {
  return [
    `const ${name} = {`,
    ...entries.map(([key, control]) => `  ${key}: ${value(key, control)},`),
    '}',
  ].join('\n')
}

export function supplementarySource(factory: string, imports: string) {
  const { body } = exampleParts(factory)
  const core: string[] = []
  const ui: string[] = []
  for (const [, names, path] of imports.matchAll(/import \{ ([^}]+) \} from '([^']+)'/g)) {
    if (!names) continue
    const target = path === '@jetset/jetset' ? core : ui
    target.push(...names.split(', ').filter((name) => new RegExp(`\\b${name}\\b`).test(body)))
  }
  return applicationSource(core, ui, body)
}
