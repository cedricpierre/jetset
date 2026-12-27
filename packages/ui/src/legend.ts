import { type Content, Widget } from '../../dom/src/index.js'

export class Legend extends Widget<HTMLLegendElement> {
  constructor(content: Content = []) {
    super(content, 'legend')
  }
}
