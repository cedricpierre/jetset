import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Timeline extends Box {
  constructor(items = []) {
    super(
      items.map(({ title, description, time }) =>
        new Box(
          [
            new Box(time ?? '', 'time').class(ui.tw.timeline.time),
            new Box(title, 'strong').class(ui.tw.text.label),
            new Box(description, 'p').class(ui.tw.typography.p),
          ],
          'li',
        ).class(ui.tw.timeline.item),
      ),
      'ol',
    )
    this.class(ui.tw.timeline.base)
  }
}
