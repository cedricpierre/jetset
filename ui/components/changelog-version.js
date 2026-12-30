import { Box } from '../../dist/index.js'
import { Badge } from './badge.js'
import { ui } from './theme.js'

export class ChangelogVersion extends Box {
  constructor(version, date, content) {
    super(
      [
        new Badge(version),
        new Box(date, 'time').class(ui.tw.text.body),
        content,
      ],
      'article',
    )
    this.class(ui.tw.changelogVersion)
  }
}
