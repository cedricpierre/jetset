import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Header extends Box {
  constructor(content) {
    super(content, 'header')
    this.style({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      minHeight: '4rem',
      borderBottom: ui.surface.base.border,
    })
  }
}
