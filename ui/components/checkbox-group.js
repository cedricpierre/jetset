import { Box, isWritableReactive, toValue } from '../../dist/index.js'
import { Checkbox } from './checkbox.js'
import { interactiveState, mapOption } from './options.js'
import { ui } from './theme.js'

export class CheckboxGroup extends Box {
  constructor(options, { label = 'Options', selected = [] } = {}) {
    const selection = interactiveState(selected)
    super(
      options.map((text) =>
        new Box(
          [
            new Checkbox(
              mapOption(selection, (values) => values.includes(text)),
              {
                label: text,
              },
            ).on('change', (event) => {
              if (!isWritableReactive(selection)) return
              const values = toValue(selection)
              const checked = event.currentTarget.checked
              if (checked && !values.includes(text))
                selection.value = [
                  ...values,
                  text,
                ]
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
