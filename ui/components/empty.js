import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Empty extends Box {
  constructor(title, description, action, { icon } = {}) {
    super(
      [
        ...(icon
          ? [
              icon,
            ]
          : []),
        new Box(title, 'h3').class(ui.tw.empty.title),
        new Box(description, 'p').class(ui.tw.empty.description),
        ...(action
          ? [
              action,
            ]
          : []),
      ],
      'section',
    )
    this.class(ui.tw.empty.base)
    this.attr('aria-live', 'polite')
  }
}
