import { Box, isReactive, toValue } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export class Avatar extends Box {
  constructor(
    name = '',
    { image, alt = name, text, icon, color = 'primary', size = 'md', chip = false } = {},
  ) {
    const fallback =
      isReactive(text) ||
      typeof text === 'function' ||
      isReactive(name) ||
      typeof name === 'function'
        ? () =>
            toValue(text) ??
            String(toValue(name) ?? '')
              .split(/\s+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0])
              .join('')
              .toUpperCase()
        : (text ??
          String(name ?? '')
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join('')
            .toUpperCase())
    const media =
      isReactive(image) ||
      typeof image === 'function' ||
      isReactive(icon) ||
      typeof icon === 'function'
        ? () => {
            const resolvedSrc = toValue(image)
            const resolvedName = toValue(icon)
            return resolvedSrc
              ? new Box('', 'img')
                  .attr('src', resolvedSrc)
                  .attr('alt', alt)
                  .class(ui.tw.avatar.image)
              : resolvedName
                ? new Icon(resolvedName).class('text-current')
                : null
          }
        : image
          ? new Box('', 'img').attr('src', image).attr('alt', alt).class(ui.tw.avatar.image)
          : icon
            ? new Icon(icon).class('text-current')
            : null
    const visual =
      typeof media === 'function' || typeof fallback === 'function'
        ? () => toValue(media) ?? toValue(fallback)
        : (media ?? fallback)
    super(
      [
        visual,
        isReactive(chip) || typeof chip === 'function'
          ? () => {
              const resolvedValue = toValue(chip)
              return resolvedValue
                ? new Box('', 'span').class([
                    ui.tw.avatar.chip,
                    ui.tw.avatar.chipColors[
                      Object.hasOwn(ui.tw.avatar.chipColors, resolvedValue)
                        ? resolvedValue
                        : 'success'
                    ],
                  ])
                : null
            }
          : chip
            ? new Box('', 'span').class([
                ui.tw.avatar.chip,
                ui.tw.avatar.chipColors[
                  Object.hasOwn(ui.tw.avatar.chipColors, chip) ? chip : 'success'
                ],
              ])
            : null,
      ],
      'span',
    )
    this.attr(
      'aria-label',
      isReactive(alt) || typeof alt === 'function' ? () => toValue(alt) || null : alt || null,
    )
    this.attr(
      'role',
      isReactive(image) || typeof image === 'function'
        ? () => (toValue(image) ? null : 'img')
        : image
          ? null
          : 'img',
    )
    this.data('color', color)
    this.data('size', size)
    this.class([
      ui.tw.avatar.base,
      () => ui.tw.avatar.sizes[toValue(size)],
      () => ui.tw.avatar.colors[toValue(color)],
      isReactive(chip) || typeof chip === 'function'
        ? () => (toValue(chip) ? 'overflow-visible' : 'overflow-hidden')
        : chip
          ? 'overflow-visible'
          : 'overflow-hidden',
    ])
  }
}
