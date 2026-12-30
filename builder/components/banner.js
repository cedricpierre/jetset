import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Banner extends Box {
  constructor(content, { color = 'primary' } = {}) {
    super(content, 'aside')
    const tone = ui.badge[color] ?? ui.badge.primary
    this.style({
      display: 'block',
      padding: '0.8rem 1rem',
      borderBottom: `1px solid ${tone.color}40`,
      backgroundColor: tone.backgroundColor,
      color: tone.color,
    })
    this.attr('role', 'status')
    this.attr('data-ui', 'banner')
    this.attr('aria-label', `Banner ${designTokens.color[color] ? color : 'primary'}`)
  }
}
