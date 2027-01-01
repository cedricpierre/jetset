import {
  Box,
  isReactive,
  isWritableReactive,
  reactive,
  toValue,
  type Value,
} from '../../dist/index.js'
import { Checkbox } from './checkbox.js'
import { ui } from './theme.js'

export class CheckboxGroup extends Box {
  constructor(
    options: readonly string[],
    {
      label = 'Options',
      selected = [],
    }: { label?: Value<string>; selected?: Value<readonly string[]> } = {},
  ) {
    const selection =
      typeof selected === 'function' || isReactive(selected) ? selected : reactive(selected)
    super(
      options.map((text) =>
        new Box(
          [
            new Checkbox(() => toValue(selection).includes(text), {
              label: text,
            }).on('change', (event) => {
              if (!isWritableReactive(selection)) return
              const values = toValue(selection)
              const target = event.currentTarget
              if (!(target instanceof HTMLInputElement)) return
              const checked = target.checked
              if (checked && !values.includes(text)) selection.value = [...values, text]
              else if (!checked) selection.value = values.filter((value) => value !== text)
            }),
            new Box(text, 'span').class(ui.tw.text.label),
          ],
          'label',
        ).class(ui.tw.layout.row),
      ),
      'fieldset',
    )
    this.attr('aria-label', label).class(ui.tw.fieldGroup.base)
  }
}
