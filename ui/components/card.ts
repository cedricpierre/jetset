import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface CardOptions {
  inset?: Value<boolean>
  variant?: Value<keyof typeof ui.tw.card.variants>
  title?: Content
  description?: Content
  header?: Content
  footer?: Content
}

export class Card extends Box {
  constructor(
    content: Content,
    { inset = false, variant = 'outline', title, description, header, footer }: CardOptions = {},
  ) {
    const hasHeader = header !== undefined || title !== undefined || description !== undefined
    const sections = []
    if (hasHeader) {
      sections.push(
        new Box(
          header ?? [
            ...(title !== undefined
              ? [new Box(title, 'h3').class([ui.tw.text.heading, 'text-lg'])]
              : []),
            ...(description !== undefined
              ? [new Box(description, 'p').class([ui.tw.text.body, 'm-0'])]
              : []),
          ],
          'header',
        ).class(ui.tw.card.header),
      )
    }
    if (content !== undefined && content !== null) {
      sections.push(new Box(content, 'div').class(ui.tw.card.body))
    }
    if (footer !== undefined) sections.push(new Box(footer, 'footer').class(ui.tw.card.footer))

    super(sections, 'section')
    this.class([
      ui.tw.card.base,
      () => ui.tw.card.variants[toValue(variant)],
      { [ui.tw.surface.inset]: inset },
    ])
    this.data('variant', variant)
  }
}
