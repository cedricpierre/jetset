import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageHero extends Box {
  constructor(title, description, actions = []) {
    super(
      [
        new Box(title, 'h1').class([
          ui.tw.text.heading,
          'text-5xl tracking-tight',
        ]),
        new Box(description, 'p').class([
          ui.tw.text.body,
          'max-w-3xl text-lg',
        ]),
        new Box(actions, 'div').class(ui.tw.layout.row),
      ],
      'section',
    )
    this.class(ui.tw.page.hero)
  }
}
