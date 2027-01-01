import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class ChangelogVersions extends Box {
  constructor(versions: Content) {
    super(versions, 'section')
    this.class(ui.tw.layout.stack)
  }
}
