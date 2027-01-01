import { batch, Box, Input, Option, reactive, Select, Widget } from '../../dist/index.js'
import { CodeBlock } from './code-block.js'

function displayValue(value) {
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'None'
  if (value === '' || value === null) return 'None'
  return String(value)
}

function initialValues(controls) {
  return Object.fromEntries(
    Object.entries(controls).map(([name, control]) => [
      name,
      reactive(structuredClone(control.initial)),
    ]),
  )
}

function controlWidget(name, control, state) {
  const ref = state[name]
  const input = control.values
    ? new Select(
        name,
        control.values.map((value) => new Option(displayValue(value), JSON.stringify(value))),
        () => JSON.stringify(ref.value),
      ).on('change', (event) => {
        const value = control.values.find(
          (value) => JSON.stringify(value) === event.currentTarget.value,
        )
        if (value !== undefined) ref.value = structuredClone(value)
      })
    : new Input(name, ref)
  return new Box(
    [
      new Box(
        [name, control.structural ? new Box('rebuild', 'small').class('docs-control-mode') : null],
        'span',
      ).class('docs-control-label'),
      input.attr('data-playground-control', name).class('docs-control-input'),
    ],
    'label',
  ).class('docs-control')
}

export function previewContent(example, state) {
  const structural = Object.entries(example.controls).filter(([, control]) => control.structural)
  // Ordinary options go to the constructor as the exact caller-owned refs.
  // Only options used to determine native structure are read as literals.
  if (!structural.length) return example.create(state)
  return () =>
    example.create({
      ...state,
      ...Object.fromEntries(structural.map(([name]) => [name, state[name].value])),
    })
}

export function playgroundSource(example, state) {
  const entries = Object.entries(example.controls)
  const declarations = entries
    .map(([name]) => `  ${name}: reactive(${JSON.stringify(state[name].value)}),`)
    .join('\n')
  const structural = entries.filter(([, control]) => control.structural)
  const args = structural.length
    ? `{ ...props, ${structural.map(([name]) => `${name}: props.${name}.value`).join(', ')} }`
    : 'props'
  return [
    "import { Application, Box, reactive } from '@jetset/jetset'",
    "import * as UI from './components/index.js'",
    '',
    'const props = {',
    declarations,
    '}',
    '',
    `const create = ${example.create.toString()}`,
    '',
    `const example = ${structural.length ? '() => ' : ''}create(${args})`,
    'UI.installTheme()',
    "new Application(example).mount('#app')",
  ].join('\n')
}

export class Playground extends Widget {
  constructor(example) {
    super()
    this.example = example
    this.state = initialValues(example.controls)
  }

  reset() {
    batch(() => {
      for (const [name, control] of Object.entries(this.example.controls)) {
        this.state[name].value = structuredClone(control.initial)
      }
    })
  }

  render() {
    const { example, state } = this
    const entries = Object.entries(example.controls)
    return new Box([
      new Box([new Box(previewContent(example, state)).class('docs-preview-inner')])
        .class('docs-preview')
        .attr('data-playground-preview', ''),
      new Box([
        new Box([
          new Box('Constructor controls', 'h3'),
          entries.length
            ? new Box('Reset', 'button')
                .attr('type', 'button')
                .class('docs-reset')
                .on('click', () => this.reset())
            : null,
        ]).class('docs-controls-heading'),
        entries.length
          ? new Box(entries.map(([name, control]) => controlWidget(name, control, state))).class(
              'docs-control-grid',
            )
          : new Box('No configurable constructor values in this example.', 'p').class('docs-muted'),
        entries.some(([, control]) => control.structural)
          ? new Box(
              'Rebuild controls set construction-time values; other controls update existing bindings.',
              'p',
            ).class('docs-muted docs-control-note')
          : entries.length
            ? new Box(
                'Controls pass writable reactive values into the example. Interact with the preview to see two-way bindings.',
                'p',
              ).class('docs-muted docs-control-note')
            : null,
      ]).class('docs-controls'),
      new CodeBlock(() => playgroundSource(example, state)),
    ]).class('docs-playground')
  }
}
