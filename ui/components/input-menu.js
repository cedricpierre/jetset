import { Select } from './select.js'

export class InputMenu extends Select {
  constructor(name, options, value, config) {
    super(name, options, value, config)
    this.attr('aria-label', name)
    this.attr('data-ui', 'input-menu')
  }
}
