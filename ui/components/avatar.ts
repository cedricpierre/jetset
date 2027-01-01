import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

export interface AvatarOptions {
  image?: Value<string> | undefined
  alt?: Value<string>
  text?: Content
  icon?: Value<string>
  color?: Value<keyof typeof ui.tw.avatar.colors>
  size?: Value<keyof typeof ui.tw.avatar.sizes>
  chip?: Value<boolean | keyof typeof ui.tw.avatar.chipColors>
}

export class Avatar extends Box {
  constructor(
    name: Value<string> = '',
    {
      image,
      alt = name,
      text,
      icon,
      color = 'primary',
      size = 'md',
      chip = false,
    }: AvatarOptions = {},
  ) {
    super(
      [
        () => {
          const src = toValue(image)
          const iconName = toValue(icon)
          if (src)
            return new Box('', 'img').attr('src', src).attr('alt', alt).class(ui.tw.avatar.image)
          if (iconName) return new Icon(iconName).class('text-current')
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
          const resolvedValue = toValue(chip)
          return resolvedValue
            ? new Box('', 'span').class([
                ui.tw.avatar.chip,
                ui.tw.avatar.chipColors[
                  typeof resolvedValue === 'string' &&
                  Object.hasOwn(ui.tw.avatar.chipColors, resolvedValue)
                    ? resolvedValue
                    : 'success'
                ],
              ])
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
