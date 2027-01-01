import type { Value } from '../../dist/index.js'
import { Avatar, type AvatarOptions } from './avatar.js'

export class ColorModeAvatar extends Avatar {
  constructor(name?: Value<string>, options?: AvatarOptions) {
    super(name, options)
    this.attr('data-color-mode-avatar', 'true')
  }
}
