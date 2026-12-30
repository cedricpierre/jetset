import { Box } from '../../dist/index.js'

export class ProseImage extends Box {
  constructor(src, alt, { caption = '' } = {}) {
    super(
      [
        new Box('', 'img')
          .attr('src', src)
          .attr('alt', alt)
          .class('h-auto max-w-full rounded-card'),
        ...(caption
          ? [
              new Box(caption, 'figcaption').class('mt-2 text-center text-sm text-muted'),
            ]
          : []),
      ],
      'figure',
    )
    this.class('my-6 text-muted')
  }
}
