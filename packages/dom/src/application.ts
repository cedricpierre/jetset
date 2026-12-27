import { type Content, Widget } from './widget.js'

export class Application extends Widget {
  override render(): Content {
    return super.render()
  }
  private target: Element | undefined
  mount(target: string | Element): this {
    if (this.target) throw new Error('Application already mounted')
    const resolved = typeof target === 'string' ? document.querySelector(target) : target
    if (!resolved) throw new Error(`Could not find mount target: ${String(target)}`)
    this.mountTo(resolved)
    this.target = resolved
    return this
  }
  override unmount(): void {
    super.unmount()
    this.target = undefined
  }
}
