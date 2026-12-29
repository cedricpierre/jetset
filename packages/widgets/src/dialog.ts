import { type Content, Widget } from '../../dom/src/index.js'

export class Dialog extends Widget<HTMLDialogElement> {
  constructor(content: Content = []) {
    super(content, 'dialog')
  }

  show(): this {
    this.requireElement().show()
    return this
  }

  showModal(): this {
    this.requireElement().showModal()
    return this
  }

  close(returnValue?: string): this {
    const element = this.requireElement()
    if (returnValue === undefined) element.close()
    else element.close(returnValue)
    return this
  }

  private requireElement(): HTMLDialogElement {
    if (!this.element) throw new Error('Dialog must be mounted before it can be opened or closed')
    return this.element
  }
}
