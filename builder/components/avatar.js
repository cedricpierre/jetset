import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Avatar extends Box {
  constructor(name, { image, size = '2.5rem' } = {}) {
    super(
      image
        ? new Box('', 'img').attr('src', image).attr('alt', name)
        : name.slice(0, 1).toUpperCase(),
      'span',
    )
    this.attr('aria-label', name)
    this.style({
      ...ui.avatar.base,
      width: size,
      height: size,
    })
  }
}
