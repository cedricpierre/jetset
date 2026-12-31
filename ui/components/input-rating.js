import { Box, isWritableReactive, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputRating extends Box {
  #value

  #disabled

  #readOnly

  #size

  constructor(
    value = 0,
    { max = 5, onChange, label = 'Rating', disabled = false, readOnly = false, size = 'md' } = {},
  ) {
    const valueState = reactive(value)
    const disabledState = reactive(disabled)
    const readOnlyState = reactive(readOnly)
    const sizeState = reactive(size)
    super(
      Array.from(
        {
          length: max,
        },
        (_, index) =>
          new Box(() => (index < this.#value.value ? '★' : '☆'), 'button')
            .attr('type', 'button')
            .attr('aria-label', `${index + 1} of ${max}`)
            .attr('aria-pressed', () => String(index < this.#value.value))
            .attr('disabled', () => this.#disabled.value || this.#readOnly.value)
            .class([
              ui.tw.button.base,
              'px-1 py-0.5',
              reactive(() => ui.tw.rating.sizes[this.#size.value] ?? ui.tw.rating.sizes.md),
              () => (index < this.#value.value ? ui.tw.rating.active : ui.tw.rating.inactive),
              () => (this.#disabled.value ? ui.tw.switch.disabled : ''),
            ])
            .on('click', () => {
              if (!this.#disabled.value && !this.#readOnly.value) {
                if (isWritableReactive(this.#value)) this.#value.value = index + 1
                onChange?.(index + 1)
              }
            }),
      ),
      'div',
    )
    this.#value = valueState
    this.#disabled = disabledState
    this.#readOnly = readOnlyState
    this.#size = sizeState
    this.attr('role', 'group').attr('aria-label', label)
    this.attr('data-readonly', () => (this.#readOnly.value ? 'true' : null))
    this.class(ui.tw.rating.base)
  }
}
