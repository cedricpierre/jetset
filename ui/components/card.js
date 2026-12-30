import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Card extends Box {
  #inset

  #variant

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
    this.#inset = reactive(inset)
    this.#variant = reactive(variant)
    this.class([
      ui.tw.card.base,
      reactive(() => ui.tw.card.variants[this.#variant.value] ?? ui.tw.card.variants.outline),
      () => (this.#inset.value ? ui.tw.surface.inset : ''),
    ])
    this.attr('data-variant', () =>
      ui.tw.card.variants[this.#variant.value] ? this.#variant.value : 'outline',
    )
  }
}
