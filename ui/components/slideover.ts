import type { Content } from '../../dist/index.js'
import { Drawer, type DrawerOptions } from './drawer.js'

export class Slideover extends Drawer {
  constructor(content: Content, options: DrawerOptions = {}) {
    super(content, options)
    this.attr('role', 'dialog').attr('aria-modal', 'true')
  }
}
