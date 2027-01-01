import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface SidebarOptions {
  width?: Value<keyof typeof ui.tw.sidebar.sizes>
}

export class Sidebar extends Box {
  constructor(content: Content, { width = '16rem' }: SidebarOptions = {}) {
    super(content, 'aside')
    this.class([
      ui.tw.sidebar.base,
      () => {
        const sizes = ui.tw.sidebar.sizes
        const widthClass = sizes[toValue(width)]
        return typeof widthClass === 'string' ? widthClass : sizes['16rem']
      },
    ])
  }
}
