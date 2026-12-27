import { type Value, Widget } from '../../dom/src/index.js'

export class Legend extends Widget<HTMLLegendElement> {
  constructor(text: Value<string | number> = '') {
    super(text, 'legend')
  }
}
