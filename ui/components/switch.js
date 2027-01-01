import { Box, Checkbox, isReactive, isWritableReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Switch extends Box {
  constructor(
    checked = false,
    onChange,
    { label = 'Switch', description = '', size = 'md', color = 'primary', disabled = false } = {},
  ) {
    const input = new Checkbox(checked)
      .attr('role', 'switch')
      .attr('aria-label', label)
      .attr('disabled', disabled)
      .class(ui.tw.switch.input)
    const readOnly =
      typeof checked === 'function' || (isReactive(checked) && !isWritableReactive(checked))
    if (onChange || readOnly) {
      input.on('change', (event) => {
        onChange?.(event.currentTarget.checked)
        if (readOnly) event.currentTarget.checked = toValue(checked)
      })
    }
    const control = new Box(
      new Box('', 'span').class([
        ui.tw.switch.thumb,
        () => ui.tw.switch.sizes[toValue(size)]?.thumb,
      ]),
      'span',
    ).class([
      ui.tw.switch.control,
      () => ui.tw.switch.sizes[toValue(size)]?.base,
      ui.tw.switch.off,
      () => ui.tw.switch.sizes[toValue(size)]?.on,
      () => ui.tw.switch.on[toValue(color)],
    ])
    super(
      [
        input,
        control,
        new Box(
          [
            new Box(label, 'span')
              .attr('hidden', () => !toValue(label))
              .class(ui.tw.text.label),
            new Box(description, 'span')
              .attr('hidden', () => !toValue(description))
              .class(ui.tw.switch.description),
          ],
          'span',
        )
          .attr('hidden', () => !toValue(label) && !toValue(description))
          .class('grid gap-0.5'),
      ],
      'label',
    )
    this.class([ui.tw.switch.base, { [ui.tw.switch.disabled]: disabled }])
    this.data('size', size)
    this.data('color', color)
  }
}
