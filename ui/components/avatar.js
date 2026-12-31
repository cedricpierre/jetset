import { Box } from '../../dist/index.js'
import { Icon } from './icon.js'
import { combineOptions, mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Avatar extends Box {
  constructor(
    name = '',
    { image, alt = name, text, icon, color = 'primary', size = 'md', chip = false } = {},
  ) {
    const resolvedColor = recipeKey(color, ui.tw.avatar.colors, 'primary')
    const resolvedSize = recipeKey(size, ui.tw.avatar.sizes, 'md')
    const fallback = combineOptions(
      text,
      name,
      (value, label) =>
        value ??
        String(label ?? '')
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join('')
          .toUpperCase(),
    )
    const media = combineOptions(image, icon, (src, name) =>
      src
        ? new Box('', 'img').attr('src', src).attr('alt', alt).class(ui.tw.avatar.image)
        : name
          ? new Icon(name).class('text-current')
          : null,
    )
    const visual = combineOptions(media, fallback, (value, initials) => value ?? initials)
    super(
      [
        visual,
        mapOption(chip, (value) =>
          value
            ? new Box('', 'span').class([
                ui.tw.avatar.chip,
                ui.tw.avatar.chipColors[
                  Object.hasOwn(ui.tw.avatar.chipColors, value) ? value : 'success'
                ],
              ])
            : null,
        ),
      ],
      'span',
    )
    this.attr(
      'aria-label',
      mapOption(alt, (value) => value || null),
    )
    this.attr(
      'role',
      mapOption(image, (value) => (value ? null : 'img')),
    )
    this.attr('data-color', resolvedColor)
    this.attr('data-size', resolvedSize)
    this.class([
      ui.tw.avatar.base,
      mapOption(resolvedSize, (key) => ui.tw.avatar.sizes[key]),
      mapOption(resolvedColor, (key) => ui.tw.avatar.colors[key]),
      mapOption(chip, (value) => (value ? 'overflow-visible' : 'overflow-hidden')),
    ])
  }
}
