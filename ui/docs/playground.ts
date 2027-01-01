import { batch, Box, type Content, type Reactive, reactive, Widget } from '../../dist/index.js'
import { Input, Select } from '../components/index.js'
import { CodeBlock } from './code-block.js'
import { playgroundSource } from './example-source.js'
import type { Control, ControlValue, PlaygroundDefinition } from './playground-controls.js'

export type PlaygroundState = Record<string, Reactive<ControlValue>>

function displayValue(value: ControlValue) {
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'None'
  if (value === '' || value === null) return 'None'
  return String(value)
}

function initialValues(controls: Record<string, Control>): PlaygroundState {
  return Object.fromEntries(
    Object.entries(controls).map(([name, control]) => [
      name,
      reactive(structuredClone(control.initial)),
    ]),
  )
}

function controlWidget(name: string, control: Control, state: PlaygroundState) {
  const ref = state[name]
  const input = control.values
    ? new Select(
        name,
        control.values.map((value) => ({ label: displayValue(value), value })),
        ref,
      )
    : new Input(name, ref as Reactive<string> | undefined)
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

export function previewContent(example: PlaygroundDefinition, state: PlaygroundState): Content {
  const structural = Object.entries(example.controls).filter(([, control]) => control.structural)
  // Ordinary options go to the constructor as the exact caller-owned refs.
  // Only options used to determine native structure are read as literals.
  // Both state and the factory's inputs come from this same control definition.
  const create = example.create as (
    inputs: Record<string, ControlValue | Reactive<ControlValue> | undefined>,
  ) => Content
  if (!structural.length) return create(state)
  return () =>
    create({
      ...state,
      ...Object.fromEntries(structural.map(([name]) => [name, state[name]?.value])),
    })
}

export class Playground extends Widget {
  readonly example: PlaygroundDefinition
  readonly source: string
  readonly state: PlaygroundState

  constructor(example: PlaygroundDefinition, source: string) {
    super()
    this.example = example
    this.source = source
    this.state = initialValues(example.controls)
  }

  reset() {
    batch(() => {
      for (const [name, control] of Object.entries(this.example.controls)) {
        const ref = this.state[name]
        if (ref) ref.value = structuredClone(control.initial)
      }
    })
  }

  override render() {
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
      new CodeBlock(() => playgroundSource(example, state, this.source)),
    ]).class('docs-playground')
  }
}
