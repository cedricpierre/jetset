import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { Button } from './button.js'
import { Icon } from './icon.js'
import { ui } from './theme.js'

type AlertColor = keyof typeof ui.tw.alert.colors
type AlertVariant = keyof typeof ui.tw.alert.colors.info

const defaultIcons: Partial<Record<AlertColor, string>> & { info: string } = {
  info: 'info',
  success: 'check',
  warning: 'warning',
  error: 'warning',
  primary: 'sparkle',
}

export interface AlertOptions {
  color?: Value<AlertColor>
  variant?: Value<AlertVariant>
  icon?: Value<string | boolean>
  action?: Content
  onClose?: (event: MouseEvent) => void
  closeLabel?: Value<string>
}

export class Alert extends Box {
  constructor(
    title: Content,
    description: Content = '',
    {
      color = 'info',
      variant = 'soft',
      icon = true,
      action,
      onClose,
      closeLabel = 'Dismiss alert',
    }: AlertOptions = {},
  ) {
    const children: Content[] = [
      () => {
        const setting = toValue(icon)
        return setting === false
          ? null
          : new Icon(
              typeof setting === 'string'
                ? setting
                : (defaultIcons[toValue(color)] ?? defaultIcons.info),
            ).class([ui.tw.alert.icon, 'text-current'])
      },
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
    this.attr('role', () => (toValue(color) === 'error' ? 'alert' : 'status'))
    this.attr('aria-live', () => (toValue(color) === 'error' ? 'assertive' : 'polite'))
    this.data('color', color)
    this.data('variant', variant)
  }
}
