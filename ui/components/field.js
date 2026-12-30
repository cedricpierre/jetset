import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class FormField extends Box {
  #label

  #control

  #hint

  #error

  #required

  #description

  #labelHidden

  #controlId

  constructor(
    label,
    control,
    { hint = '', error = '', required = false, description = '', labelHidden = false, id } = {},
  ) {
    const labelState = reactive(label)
    const hintState = reactive(hint)
    const errorState = reactive(error)
    const requiredState = reactive(required)
    const descriptionState = reactive(description)
    const labelHiddenState = reactive(labelHidden)
    const controlIdState = reactive(
      id ??
        `jetset-field-${String(label)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')}`,
    )
    super(
      [
        () =>
          this.#labelHidden.value
            ? null
            : new Box(
                () => (this.#required.value ? `${this.#label.value} *` : this.#label.value),
                'label',
              )
                .attr('for', this.#controlId)
                .class(ui.tw.fieldGroup.label),
        control,
        () =>
          this.#description.value && !this.#error.value && !this.#hint.value
            ? new Box(() => this.#description.value, 'small')
                .attr('id', () => `${this.#controlId.value}-message`)
                .class(ui.tw.fieldGroup.hint)
            : null,
        () =>
          this.#error.value || this.#hint.value
            ? new Box(() => this.#error.value || this.#hint.value, 'small')
                .attr('id', () => `${this.#controlId.value}-message`)
                .class([
                  ui.tw.fieldGroup.hint,
                  () => (this.#error.value ? ui.tw.fieldGroup.error : ''),
                ])
            : null,
      ],
      'div',
    )
    this.#label = labelState
    this.#control = control
    this.#hint = hintState
    this.#error = errorState
    this.#required = requiredState
    this.#description = descriptionState
    this.#labelHidden = labelHiddenState
    this.#controlId = controlIdState
    this.#control.attr('id', this.#controlId)
    this.#control.attr('aria-describedby', () =>
      this.#error.value || this.#hint.value || this.#description.value
        ? `${this.#controlId.value}-message`
        : null,
    )
    this.#control.attr('aria-required', () => (this.#required.value ? 'true' : null))
    this.#control.attr('aria-invalid', () => (this.#error.value ? 'true' : null))
    this.class(ui.tw.fieldGroup.base)
    this.attr('data-invalid', () => (this.#error.value ? 'true' : null))
  }
}
