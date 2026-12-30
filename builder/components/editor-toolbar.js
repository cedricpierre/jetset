import { ToggleGroup } from './toggle-group.js'

export class EditorToolbar extends ToggleGroup {
  constructor(toggles) {
    super(toggles, {
      label: 'Editor toolbar',
    })
    this.attr('aria-label', 'Editor toolbar')
  }
}
