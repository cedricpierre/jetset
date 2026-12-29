import { type Value, Widget } from '../../dom/src/index.js'

export class Output extends Widget<HTMLOutputElement> {
  constructor(text: Value<string | number> = '') {
    super(text, 'output')
  }
}
