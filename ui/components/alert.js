import { Box, isReactive, toValue } from '../../dist/index.js'
import { Button } from './button.js'
import { Icon } from './icon.js'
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
    const colorChanges = isReactive(color) || typeof color === 'function'
    const children = [
      isReactive(icon) || typeof icon === 'function' || colorChanges
        ? () => {
            const resolvedSetting = toValue(icon)
            return resolvedSetting === false
              ? null
              : new Icon(
                  typeof resolvedSetting === 'string'
                    ? resolvedSetting
                    : (defaultIcons[toValue(color)] ?? defaultIcons.info),
                ).class([ui.tw.alert.icon, 'text-current'])
          }
        : icon === false
          ? null
          : new Icon(
              typeof icon === 'string' ? icon : (defaultIcons[color] ?? defaultIcons.info),
            ).class([ui.tw.alert.icon, 'text-current']),
    ]
    children.push(
      new Box(
        [
          ...(title ? [new Box(title, 'strong').class(ui.tw.alert.title)] : []),
          ...(description ? [new Box(description, 'p').class(ui.tw.alert.description)] : []),
          ...(action ? [new Box(action, 'div').class(ui.tw.alert.action)] : []),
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
    this.class([ui.tw.alert.base, () => ui.tw.alert.colors[toValue(color)]?.[toValue(variant)]])
    this.attr(
      'role',
      colorChanges
        ? () => (toValue(color) === 'error' ? 'alert' : 'status')
        : color === 'error'
          ? 'alert'
          : 'status',
    )
    this.attr(
      'aria-live',
      colorChanges
        ? () => (toValue(color) === 'error' ? 'assertive' : 'polite')
        : color === 'error'
          ? 'assertive'
          : 'polite',
    )
    this.data('color', color)
    this.data('variant', variant)
  }
}
