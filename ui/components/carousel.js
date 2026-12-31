import { Box, isWritableReactive } from '../../dist/index.js'
import { Button } from './button.js'
import { interactiveState, mapOption } from './options.js'
import { ui } from './theme.js'

export class Carousel extends Box {
  constructor(items = [], { active = 0, onSelect } = {}) {
    const selection = interactiveState(active)
    const current = mapOption(selection, (value) =>
      Math.max(0, Math.min(value, Math.max(items.length - 1, 0))),
    )
    super([
      new Box(
        items.map((item, index) =>
          new Box(item, 'div')
            .attr('role', 'group')
            .attr('aria-roledescription', 'slide')
            .attr('aria-label', `${index + 1} of ${items.length}`)
            .attr(
              'hidden',
              mapOption(current, (value) => (index !== value ? '' : null)),
            )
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
            .attr(
              'aria-pressed',
              mapOption(current, (value) => index === value),
            )
            .class([
              ui.tw.carousel.control,
              mapOption(current, (value) => (index === value ? ui.tw.carousel.active : '')),
            ])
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
