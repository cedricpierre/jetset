import { Avatar } from './avatar.js'

export class ColorModeAvatar extends Avatar {
  constructor(name, options) {
    super(name, options)
    this.attr('data-color-mode-avatar', 'true')
  }
}
