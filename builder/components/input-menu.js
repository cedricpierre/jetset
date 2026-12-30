import { Select } from './select.js'

export class InputMenu extends Select {
  constructor(name, options, value) {
    super(name, options, value)
    this.attr('aria-label', name)
    this.attr('data-ui', 'input-menu')
  }
}
