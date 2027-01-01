import { expect, test } from 'bun:test'

import { playgroundSource, supplementarySource } from '../docs/example-source.js'
import type { PlaygroundDefinition } from '../docs/playground-controls.js'

const transpiler = new Bun.Transpiler({ loader: 'ts' })

test('builds a JavaScript snippet from a transpiled playground factory', () => {
  const compiled = transpiler.transformSync(`
    const create = ({ label, ...options }: { label: string; size: number }) =>
      new UI.Button(label, options)
  `)
  const example: PlaygroundDefinition = {
    signature: 'Button(label, options)',
    description: 'Render a button.',
    controls: { label: { initial: 'Save' }, size: { initial: 1, structural: true } },
    create: new Function(`${compiled}\nreturn create`)() as PlaygroundDefinition['create'],
  }

  const source = playgroundSource(
    example,
    { label: { value: 'Save' }, size: { value: 2 } },
    example.create.toString(),
  )
  expect(source).toContain("import { Application, reactive } from '@jetset/jetset'")
  expect(source).toContain("import { Button } from './dist/index.js'")
  expect(source).toContain('const label = reactive("Save")')
  expect(source).toContain('  size: 2,')
  expect(source).toContain('const example = new Button(label, options)')
  expect(source).not.toContain('UI.Button')
  expect(() => new Bun.Transpiler({ loader: 'js' }).transformSync(source)).not.toThrow()
})

test('keeps declarations and removes the factory return from a supplementary snippet', () => {
  const compiled = transpiler.transformSync(`
    const create = () => {
      const label: string = "Save"
      return new Button(label)
    }
  `)
  const create = new Function(`${compiled}\nreturn create`)() as () => string
  const source = supplementarySource(
    create.toString(),
    "import { Button } from './components/index.js'",
  )

  expect(source).toContain('const label = "Save"')
  expect(source).toContain('const example = new Button(label)')
  expect(source).not.toContain('return new Button')
  expect(() => new Bun.Transpiler({ loader: 'js' }).transformSync(source)).not.toThrow()
})
