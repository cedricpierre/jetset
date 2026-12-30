import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageHero extends Box {
  constructor(title, description, actions = []) {
    super(
      [
        new Box(title, 'h1').style(ui.typography.h1),
        new Box(description, 'p').style(ui.typography.p),
        new Box(actions, 'div').style(ui.layout.row),
      ],
      'section',
    )
    this.style({
      display: 'grid',
      justifyItems: 'start',
      gap: '1.25rem',
      paddingBlock: '4rem',
    })
  }
}
