import { Box } from '../../dist/index.js'
import { Button } from './button.js'
import { Icon } from './icon.js'
import { colorVariant, combineOptions, mapOption } from './options.js'
import { ui } from './theme.js'

const defaultIcons = {
  info: 'info',
  success: 'check',
  warning: 'warning',
  error: 'warning',
  primary: 'sparkle',
}

export class Alert extends Box {
  constructor(
    title,
    description = '',
    {
      color = 'info',
      variant = 'soft',
      icon = true,
      action,
      onClose,
      closeLabel = 'Dismiss alert',
    } = {},
  ) {
    const recipe = colorVariant(color, variant, ui.tw.alert.colors, 'info', 'soft')
    const iconName = mapOption(recipe.color, (value) => defaultIcons[value])
    const children = [
      combineOptions(icon, iconName, (setting, name) =>
        setting === false
          ? null
          : new Icon(typeof setting === 'string' ? setting : name).class([
              ui.tw.alert.icon,
              'text-current',
            ]),
      ),
    ]
    children.push(
      new Box(
        [
          ...(title
            ? [
                new Box(title, 'strong').class(ui.tw.alert.title),
              ]
            : []),
          ...(description
            ? [
                new Box(description, 'p').class(ui.tw.alert.description),
              ]
            : []),
          ...(action
            ? [
                new Box(action, 'div').class(ui.tw.alert.action),
              ]
            : []),
        ],
        'div',
      ).class(ui.tw.alert.content),
    )
    if (onClose) {
      children.push(
        new Button('×', {
          color: 'neutral',
          variant: 'ghost',
          size: 'xs',
        })
          .on('click', onClose)
          .attr('aria-label', closeLabel)
          .class(ui.tw.alert.close),
      )
    }
    super(children, 'aside')
    this.class([
      ui.tw.alert.base,
      recipe.classes,
    ])
    this.attr(
      'role',
      mapOption(recipe.color, (value) => (value === 'error' ? 'alert' : 'status')),
    )
    this.attr(
      'aria-live',
      mapOption(recipe.color, (value) => (value === 'error' ? 'assertive' : 'polite')),
    )
    this.attr('data-color', recipe.color)
    this.attr('data-variant', recipe.variant)
  }
}
