import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Skeleton extends Box {
  constructor({ width = '100%', height = '1rem', radius = designTokens.radius.small } = {}) {
    super('', 'div')
    this.attr('aria-hidden', 'true')
    this.class(ui.tw.skeleton)
    this.style({
      width,
      height,
      borderRadius: radius,
    })
  }
}
