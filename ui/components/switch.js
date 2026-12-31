import { Box, Checkbox } from '../../dist/index.js'
import { combineOptions, interactiveState, mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Switch extends Box {
  constructor(
    checked = false,
    onChange,
    { label = 'Switch', description = '', size = 'md', color = 'primary', disabled = false } = {},
  ) {
    const state = interactiveState(checked)
    const resolvedSize = recipeKey(size, ui.tw.switch.sizes, 'md')
    const resolvedColor = recipeKey(color, ui.tw.switch.on, 'primary')
    const input = new Checkbox(state)
      .attr('role', 'switch')
      .attr('aria-label', label)
      .attr('disabled', disabled)
      .class(ui.tw.switch.input)
    if (onChange) input.on('change', (event) => onChange(event.currentTarget.checked))
    const control = new Box(
      new Box('', 'span').class([
        ui.tw.switch.thumb,
        mapOption(resolvedSize, (key) => ui.tw.switch.sizes[key].thumb),
        combineOptions(state, resolvedSize, (checked, key) =>
          checked ? ui.tw.switch.sizes[key].on : '',
        ),
      ]),
      'span',
    ).class([
      ui.tw.switch.control,
      mapOption(resolvedSize, (key) => ui.tw.switch.sizes[key].base),
      combineOptions(state, resolvedColor, (checked, key) =>
        checked ? ui.tw.switch.on[key] : ui.tw.switch.off,
      ),
    ])
    super(
      [
        input,
        control,
        combineOptions(label, description, (label, description) =>
          label || description
            ? new Box(
                [
                  label ? new Box(label, 'span').class(ui.tw.text.label) : null,
                  description ? new Box(description, 'span').class(ui.tw.switch.description) : null,
                ],
                'span',
              ).class('grid gap-0.5')
            : null,
        ),
      ],
      'label',
    )
    this.class([
      ui.tw.switch.base,
      mapOption(disabled, (value) => (value ? ui.tw.switch.disabled : '')),
    ])
    this.attr('data-size', resolvedSize)
    this.attr('data-color', resolvedColor)
  }
}
