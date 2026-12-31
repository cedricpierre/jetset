import { Select } from './select.js'

export class SelectMenu extends Select {
  constructor(name, options, value, config) {
    super(name, options, value, config)
    this.attr('aria-label', name)
  }
}
