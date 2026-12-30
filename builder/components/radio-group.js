import { Box } from '../../dist/index.js'
import { Radio } from './radio.js'
import { ui } from './theme.js'

export class RadioGroup extends Box {
  constructor(name, options, selected, { label = name } = {}) {
    super(
      options.map(([text, value]) =>
        new Box(
          [
            new Radio(name, value, selected),
            new Box(text, 'span').style(ui.text.label),
          ],
          'label',
        ).style(ui.layout.row),
      ),
      'fieldset',
    )
    this.attr('aria-label', label).style(ui.fieldGroup.base)
  }
}
