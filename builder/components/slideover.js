import { Drawer } from './drawer.js'

export class Slideover extends Drawer {
  constructor(content, options = {}) {
    super(content, options)
    this.attr('role', 'dialog').attr('aria-modal', 'true')
  }
}
