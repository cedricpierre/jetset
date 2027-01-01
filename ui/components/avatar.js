import { Box, toValue } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export class Avatar extends Box {
  constructor(
    name = '',
    { image, alt = name, text, icon, color = 'primary', size = 'md', chip = false } = {},
  ) {
    let picture
    let fallbackIcon
    let marker
    super(
      [
        () => {
          if (toValue(image))
            return (picture ??= new Box('', 'img')
              .attr('src', image)
              .attr('alt', alt)
              .class(ui.tw.avatar.image))
          if (toValue(icon)) return (fallbackIcon ??= new Icon(icon).class('text-current'))
          return (
            toValue(text) ??
            String(toValue(name) ?? '')
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0])
              .join('')
              .toUpperCase()
          )
        },
        () => {
          return toValue(chip)
            ? (marker ??= new Box('', 'span').class([
                ui.tw.avatar.chip,
                () => {
                  const value = toValue(chip)
                  return ui.tw.avatar.chipColors[
                    Object.hasOwn(ui.tw.avatar.chipColors, value) ? value : 'success'
                  ]
                },
              ]))
            : null
        },
      ],
      'span',
    )
    this.attr('aria-label', () => toValue(alt) || null)
    this.attr('role', () => (toValue(image) ? null : 'img'))
    this.data('color', color)
    this.data('size', size)
    this.class([
      ui.tw.avatar.base,
      () => ui.tw.avatar.sizes[toValue(size)],
      () => ui.tw.avatar.colors[toValue(color)],
      () => (toValue(chip) ? 'overflow-visible' : 'overflow-hidden'),
    ])
  }
}
