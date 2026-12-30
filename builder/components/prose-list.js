import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class ProseList extends Box {
  constructor(items, { ordered = false } = {}) {
    super(
      items.map((item) => new Box(item, 'li')),
      ordered ? 'ol' : 'ul',
    )
    this.style({
      display: 'grid',
      gap: '0.4rem',
      paddingInlineStart: '1.4rem',
      color: designTokens.color.muted,
      lineHeight: '1.65',
    })
  }
}
