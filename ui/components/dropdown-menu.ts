import {
  Box,
  type Content,
  isReactive,
  type Reactive,
  reactive,
  toValue,
  type Value,
} from '../../dist/index.js'
import { Button, type ButtonOptions } from './button.js'
import { ui } from './theme.js'

export interface DropdownMenuItem {
  label: Content
  disabled?: Value<boolean>
  onSelect?: () => void
}

export interface DropdownMenuOptions<T extends DropdownMenuItem> extends Pick<
  ButtonOptions,
  'variant' | 'color' | 'size' | 'disabled'
> {
  open?: boolean | Reactive<boolean>
  placement?: Value<'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'>
  onSelect?: (item: T) => void
}

export class DropdownMenu<T extends DropdownMenuItem> extends Box {
  constructor(
    label: Value<string>,
    items: readonly T[] = [],
    {
      variant = 'solid',
      color = 'primary',
      size = 'md',
      open = false,
      placement = 'bottom-start',
      onSelect,
      disabled,
    }: DropdownMenuOptions<T> = {},
  ) {
    const isOpen = isReactive(open) ? open : reactive(open)
    super([
      new Button(label, { variant, color, size })
        .attr('aria-haspopup', 'menu')
        .attr('disabled', disabled)
        .on('click', () => {
          isOpen.value = !isOpen.value
        }),
      () => {
        if (isOpen.value) {
          return new Box(
            items.map((item) =>
              new Box(item.label, 'button')
                .attr('type', 'button')
                .attr('role', 'menuitem')
                .attr('disabled', item.disabled ?? false)
                .class([ui.tw.navigation.menuItem, { [ui.tw.switch.disabled]: item.disabled }])
                .on('click', () => {
                  if (toValue(item.disabled)) return
                  item.onSelect?.()
                  onSelect?.(item)
                }),
            ),
            'div',
          )
            .attr('role', 'menu')
            .class([
              ui.tw.navigation.panel,
              () =>
                toValue(placement).startsWith('top') ? 'bottom-[calc(100%+0.35rem)] top-auto' : '',
              () => (toValue(placement).endsWith('end') ? 'left-auto right-0' : ''),
            ])
        }
      },
    ])
    this.attr('aria-label', label)
    this.class('relative w-fit')
  }
}
