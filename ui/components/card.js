import { Box } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Card extends Box {
  constructor(
    content,
    { inset = false, variant = 'outline', title, description, header, footer } = {},
  ) {
    const hasHeader = header !== undefined || title !== undefined || description !== undefined
    const sections = []
    if (hasHeader) {
      sections.push(
        new Box(
          header ?? [
            ...(title !== undefined
              ? [
                  new Box(title, 'h3').class([
                    ui.tw.text.heading,
                    'text-lg',
                  ]),
                ]
              : []),
            ...(description !== undefined
              ? [
                  new Box(description, 'p').class([
                    ui.tw.text.body,
                    'm-0',
                  ]),
                ]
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
    const resolvedVariant = recipeKey(variant, ui.tw.card.variants, 'outline')
    this.class([
      ui.tw.card.base,
      mapOption(resolvedVariant, (key) => ui.tw.card.variants[key]),
      mapOption(inset, (value) => (value ? ui.tw.surface.inset : '')),
    ])
    this.attr('data-variant', resolvedVariant)
  }
}
