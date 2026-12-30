import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ChangelogVersions extends Box {
  constructor(versions) {
    super(versions, 'section')
    this.class(ui.tw.layout.stack)
  }
}
