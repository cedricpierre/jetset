import { Select } from './select.js'

export class SelectMenu extends Select {
  constructor(name, options, value) {
    super(name, options, value)
    this.attr('aria-label', name)
  }
}
