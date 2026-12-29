import type { Content } from '../../dom/src/index.js'
import { Box } from './box.js'

/** Establishes the containing block for explicitly positioned overlay children. */
export class Stack extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({
      position: 'relative',
    })
  }
}
