import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputRating extends Box {
  constructor(
    value = 0,
    { max = 5, onChange, label = 'Rating', disabled = false, readOnly = false, size = 'md' } = {},
  ) {
    super(
      Array.from(
        {
          length: max,
        },
        (_, index) =>
          new Box(index < value ? '★' : '☆', 'button')
            .attr('type', 'button')
            .attr('aria-label', `${index + 1} of ${max}`)
            .attr('aria-pressed', String(index < value))
            .attr('disabled', disabled || readOnly)
            .class([
              ui.tw.button.base,
              'px-1 py-0.5',
              ui.tw.rating.sizes[size] ?? ui.tw.rating.sizes.md,
              index < value ? ui.tw.rating.active : ui.tw.rating.inactive,
              disabled ? ui.tw.switch.disabled : '',
            ])
            .on('click', () => {
              if (!disabled && !readOnly) onChange?.(index + 1)
            }),
      ),
      'div',
    )
    this.attr('role', 'group').attr('aria-label', label)
    this.attr('data-readonly', readOnly ? 'true' : null)
    this.class(ui.tw.rating.base)
  }
}
