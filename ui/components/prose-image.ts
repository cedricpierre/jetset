import { Box, type Content, type Value } from '../../dist/index.js'

export class ProseImage extends Box {
  constructor(
    src: Value<string>,
    alt: Value<string>,
    { caption = '' }: { caption?: Content } = {},
  ) {
    super(
      [
        new Box('', 'img')
          .attr('src', src)
          .attr('alt', alt)
          .class('h-auto max-w-full rounded-card'),
        ...(caption
          ? [new Box(caption, 'figcaption').class('mt-2 text-center text-sm text-muted')]
          : []),
      ],
      'figure',
    )
    this.class('my-6 text-muted')
  }
}
