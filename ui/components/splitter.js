import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Splitter extends Box {
  constructor(start, end, { orientation = 'horizontal' } = {}) {
    super([
      start,
      end,
    ])
    this.attr('role', 'group').attr('aria-orientation', orientation)
    this.class(orientation === 'horizontal' ? ui.tw.splitter.horizontal : ui.tw.splitter.vertical)
  }
}
