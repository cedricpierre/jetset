import { Box } from '../../dist/index.js'
import { Button } from './button.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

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
    const normalizedColor = ui.tw.alert.colors[color] ? color : 'info'
    const normalizedVariant = ui.tw.alert.colors[normalizedColor][variant] ? variant : 'soft'
    const iconName =
      {
        info: 'info',
        success: 'check',
        warning: 'warning',
        error: 'warning',
        primary: 'sparkle',
      }[color] ?? 'info'
    const children = []
    if (icon !== false)
      children.push(
        (typeof icon === 'string' ? new Icon(icon) : new Icon(iconName)).class([
          ui.tw.alert.icon,
          'text-current',
        ]),
      )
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
      ui.tw.alert.colors[normalizedColor][normalizedVariant],
    ])
    this.attr('role', color === 'error' ? 'alert' : 'status')
    this.attr('aria-live', color === 'error' ? 'assertive' : 'polite')
    this.attr('data-color', normalizedColor)
    this.attr('data-variant', normalizedVariant)
  }
}
