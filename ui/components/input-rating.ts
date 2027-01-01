import {
  Box,
  isReactive,
  isWritableReactive,
  reactive,
  toValue,
  type Value,
} from '../../dist/index.js'
import { ui } from './theme.js'

export interface InputRatingOptions {
  max?: number
  onChange?: (rating: number) => void
  label?: Value<string>
  disabled?: Value<boolean>
  readOnly?: Value<boolean>
  size?: Value<keyof typeof ui.tw.rating.sizes>
}

export class InputRating extends Box {
  constructor(
    value: Value<number> = 0,
    {
      max = 5,
      onChange,
      label = 'Rating',
      disabled = false,
      readOnly = false,
      size = 'md',
    }: InputRatingOptions = {},
  ) {
    const state = typeof value === 'function' || isReactive(value) ? value : reactive(value)
    const unavailable = () => toValue(disabled) || toValue(readOnly)
    super(
      Array.from(
        {
          length: max,
        },
        (_, index) =>
          new Box(() => (index < toValue(state) ? '★' : '☆'), 'button')
            .attr('type', 'button')
            .attr('aria-label', `${index + 1} of ${max}`)
            .attr('aria-pressed', () => index < toValue(state))
            .attr('disabled', unavailable)
            .class([
              ui.tw.button.base,
              'px-1 py-0.5',
              () => ui.tw.rating.sizes[toValue(size)],
              () => (index < toValue(state) ? ui.tw.rating.active : ui.tw.rating.inactive),
              { [ui.tw.switch.disabled]: disabled },
            ])
            .on('click', () => {
              if (toValue(unavailable)) return
              if (isWritableReactive(state)) state.value = index + 1
              onChange?.(index + 1)
            }),
      ),
      'div',
    )
    this.attr('role', 'group').attr('aria-label', label)
    this.attr('data-readonly', () => (toValue(readOnly) ? 'true' : null))
    this.data('size', size)
    this.class(ui.tw.rating.base)
  }
}
