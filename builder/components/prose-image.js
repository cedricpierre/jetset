import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class ProseImage extends Box {
  constructor(src, alt, { caption = '' } = {}) {
    super(
      [
        new Box('', 'img').attr('src', src).attr('alt', alt),
        ...(caption
          ? [
              new Box(caption, 'figcaption'),
            ]
          : []),
      ],
      'figure',
    )
    this.style({
      margin: '1.5rem 0',
      color: designTokens.color.muted,
    })
  }
}
