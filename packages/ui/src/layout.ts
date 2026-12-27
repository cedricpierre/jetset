import type { Content, Value } from '../../dom/src/index.js'
import { Box } from './box.js'

export class Stack extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({ display: 'grid' })
  }
  override onMount(): void {
    this.element?.style.setProperty('isolation', 'isolate')
    for (const child of Array.from(this.element?.children ?? [])) {
      if (child instanceof HTMLElement) child.style.gridArea = '1 / 1'
    }
  }
}

export class Grid extends Box {
  constructor(content: Content = [], columns: Value<string> = '1fr') {
    super(content)
    this.style({ display: 'grid', gridTemplateColumns: columns })
  }
}

export class Spacer extends Box {
  constructor() {
    super()
    this.style({ flexGrow: 1 })
    this.attr('aria-hidden', 'true')
  }
}

export class Center extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({ display: 'flex', alignItems: 'center', justifyContent: 'center' })
  }
}

export class Wrap extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({ display: 'flex', flexWrap: 'wrap' })
  }
}

export class ScrollView extends Box {
  constructor(content: Content = []) {
    super(content)
    this.style({ overflow: 'auto', minHeight: 0, minWidth: 0 })
  }
}
