import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class InputRating extends Box {
  constructor(value = 0, { max = 5, onChange } = {}) {
    super(
      Array.from(
        {
          length: max,
        },
        (_, index) =>
          new Box(index < value ? '★' : '☆', 'button')
            .attr('aria-label', `${index + 1} of ${max}`)
            .attr('aria-pressed', String(index < value))
            .style(ui.button.base)
            .on('click', () => onChange?.(index + 1)),
      ),
      'div',
    )
    this.attr('role', 'group').attr('aria-label', 'Rating')
    this.style({
      display: 'flex',
      gap: '0.25rem',
    })
  }
}
