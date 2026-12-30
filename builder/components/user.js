import { Box } from '../../dist/index.js'
import { Avatar } from './avatar.js'
import { ui } from './theme.js'

export class User extends Box {
  constructor(name, { description = '', image } = {}) {
    super(
      [
        new Avatar(name, {
          image,
        }),
        new Box(
          [
            new Box(name, 'strong').style(ui.text.label),
            new Box(description, 'small').style(ui.text.body),
          ],
          'span',
        ),
      ],
      'div',
    )
    this.style({
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    })
  }
}
