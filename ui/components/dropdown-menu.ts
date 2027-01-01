import {
  Box,
  type Content,
  isReactive,
  isWritableReactive,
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
  private readonly isOpen: Reactive<boolean>
  private readonly outsideClick = (event: MouseEvent) => {
    if (
      this.element &&
      !event.composedPath().includes(this.element) &&
      isWritableReactive(this.isOpen)
    )
      this.isOpen.value = false
  }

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
    const trigger = new Button(label, { variant, color, size, disabled: disabled ?? false })
      .attr('aria-haspopup', 'menu')
      .attr('aria-expanded', isOpen)

    super([
      trigger,
      () => {
        if (isOpen.value) {
          return new Box(
            items.map((item) =>
              new Box(item.label, 'button')
                .attr('type', 'button')
                .attr('role', 'menuitem')
                .attr('disabled', item.disabled ?? false)
                .attr('tabindex', -1)
                .class([ui.tw.navigation.menuItem, { [ui.tw.switch.disabled]: item.disabled }])
                .on('click', () => {
                  if (toValue(item.disabled)) return
                  if (isWritableReactive(isOpen)) isOpen.value = false
                  trigger.element?.focus()
                  item.onSelect?.()
                  onSelect?.(item)
                }),
            ),
            'div',
          )
            .attr('role', 'menu')
            .attr('aria-label', label)
            .class([
              ui.tw.navigation.panel,
              () =>
                toValue(placement).startsWith('top') ? 'bottom-[calc(100%+0.35rem)] top-auto' : '',
              () => (toValue(placement).endsWith('end') ? 'left-auto right-0' : ''),
            ])
        }
      },
    ])
    this.isOpen = isOpen
    this.attr('aria-label', label)
    this.class('relative w-fit')
    trigger.on('click', () => {
      if (isWritableReactive(isOpen)) isOpen.value = !isOpen.value
      if (isOpen.value)
        this.element?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')?.focus()
    })
    this.on('keydown', (event) => {
      if (event.key === 'Escape' && isOpen.value) {
        event.preventDefault()
        event.stopPropagation()
        if (isWritableReactive(isOpen)) isOpen.value = false
        trigger.element?.focus()
        return
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
      if (
        event.target === trigger.element &&
        (event.key === 'ArrowDown' || event.key === 'ArrowUp')
      ) {
        if (isWritableReactive(isOpen)) isOpen.value = true
      } else if (!isOpen.value || event.target === trigger.element) return
      const enabled = Array.from(
        this.element?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? [],
      )
      if (!enabled.length) return
      event.preventDefault()
      const index = enabled.findIndex((item) => item === event.target)
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? enabled.length - 1
            : event.key === 'ArrowDown'
              ? (index + 1) % enabled.length
              : index < 0
                ? enabled.length - 1
                : (index + enabled.length - 1) % enabled.length
      enabled[next]?.focus()
    })
    this.on('focusout', (event) => {
      if (
        event.relatedTarget instanceof Node &&
        !this.element?.contains(event.relatedTarget) &&
        isWritableReactive(isOpen)
      )
        isOpen.value = false
    })
  }

  override onMount(): void {
    this.element?.ownerDocument.addEventListener('click', this.outsideClick, true)
  }

  override onUnmount(): void {
    this.element?.ownerDocument.removeEventListener('click', this.outsideClick, true)
  }
}
