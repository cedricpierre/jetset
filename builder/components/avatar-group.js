import { Box } from '../../dist/index.js'

export class AvatarGroup extends Box {
  constructor(avatars) {
    super(avatars)
    this.style({
      display: 'flex',
      alignItems: 'center',
      gap: '-0.5rem',
    })
    this.attr('aria-label', 'Team members')
    this.attr('data-ui', 'avatar-group')
  }
}
