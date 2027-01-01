import type { Content } from '../../dist/index.js'
import { ToggleGroup } from './toggle-group.js'

export class EditorToolbar extends ToggleGroup {
  constructor(toggles: Content) {
    super(toggles, {
      label: 'Editor toolbar',
    })
    this.attr('aria-label', 'Editor toolbar')
  }
}
