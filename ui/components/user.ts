import { Box, type Content, type Value } from '../../dist/index.js'
import { Avatar } from './avatar.js'
import { ui } from './theme.js'

export class User extends Box {
  constructor(
    name: Value<string>,
    { description = '', image }: { description?: Content; image?: Value<string> } = {},
  ) {
    super(
      [
        new Avatar(name, {
          image,
        }),
        new Box(
          [
            new Box(name, 'strong').class(ui.tw.text.label),
            new Box(description, 'small').class(ui.tw.text.body),
          ],
          'span',
        ).class(ui.tw.user.identity),
      ],
      'div',
    )
    this.class(ui.tw.user.base)
  }
}
