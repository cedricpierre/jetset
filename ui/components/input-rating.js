import { Box, isReactive, isWritableReactive, reactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputRating extends Box {
  constructor(
    value = 0,
    { max = 5, onChange, label = 'Rating', disabled = false, readOnly = false, size = 'md' } = {},
  ) {
    const state = isReactive(value) || typeof value === 'function' ? value : reactive(value)
    const unavailable =
      isReactive(disabled) ||
      typeof disabled === 'function' ||
      isReactive(readOnly) ||
      typeof readOnly === 'function'
        ? () => toValue(disabled) || toValue(readOnly)
        : disabled || readOnly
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
    this.attr(
      'data-readonly',
      isReactive(readOnly) || typeof readOnly === 'function'
        ? () => (toValue(readOnly) ? 'true' : null)
        : readOnly
          ? 'true'
          : null,
    )
    this.data('size', size)
    this.class(ui.tw.rating.base)
  }
}
