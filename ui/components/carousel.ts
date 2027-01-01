import {
  Box,
  type Content,
  isReactive,
  isWritableReactive,
  reactive,
  toValue,
  type Value,
} from '../../dist/index.js'
import { Button } from './button.js'
import { ui } from './theme.js'

export class Carousel extends Box {
  constructor(
    items: readonly Content[] = [],
    { active = 0, onSelect }: { active?: Value<number>; onSelect?: (index: number) => void } = {},
  ) {
    const selection = typeof active === 'function' || isReactive(active) ? active : reactive(active)
    const current = () => Math.max(0, Math.min(toValue(selection), Math.max(items.length - 1, 0)))
    super([
      new Box(
        items.map((item, index) =>
          new Box(item, 'div')
            .attr('role', 'group')
            .attr('aria-roledescription', 'slide')
            .attr('aria-label', `${index + 1} of ${items.length}`)
            .attr('hidden', () => (index !== current() ? '' : null))
            .class(ui.tw.carousel.slide),
        ),
        'div',
      ).attr('aria-live', 'polite'),
      new Box(
        items.map((_, index) =>
          new Button(String(index + 1), {
            color: 'neutral',
            variant: 'ghost',
            size: 'sm',
          })
            .attr('aria-label', `Show item ${index + 1}`)
            .attr('aria-pressed', () => index === current())
            .class([ui.tw.carousel.control, { [ui.tw.carousel.active]: () => index === current() }])
            .on('click', () => {
              if (isWritableReactive(selection)) selection.value = index
              onSelect?.(index)
            }),
        ),
        'nav',
      )
        .attr('aria-label', 'Carousel slides')
        .class(ui.tw.carousel.controls),
    ])
    this.attr('aria-roledescription', 'carousel')
    this.class(ui.tw.carousel.base)
  }
}
