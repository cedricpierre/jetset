import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class DashboardNavbar extends Box {
  constructor(content) {
    super(content, 'header')
    this.style({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      padding: '0.75rem 1rem',
      borderBottom: ui.surface.base.border,
    })
  }
}
