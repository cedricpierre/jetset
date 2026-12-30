import { Box } from '../../dist/index.js'
import { Checkbox } from './checkbox.js'
import { ui } from './theme.js'

export class CheckboxGroup extends Box {
  constructor(options, { label = 'Options', selected = [] } = {}) {
    super(
      options.map((text) =>
        new Box(
          [
            new Checkbox(selected.includes(text), {
              label: text,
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
