import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class EditorDragHandle extends Box {
  constructor() {
    super('⋮⋮', 'button')
    this.attr('aria-label', 'Move block').attr('draggable', 'true')
    this.class(ui.tw.navigation.item)
  }
}
