import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class AvatarGroup extends Box {
  constructor(avatars: Content) {
    super(avatars)
    this.class(ui.tw.avatarGroup)
    this.attr('aria-label', 'Team members')
    this.attr('data-ui', 'avatar-group')
  }
}
