import { Form as NativeForm } from '../../dist/index.js'
import { ui } from './theme.js'

export class Form extends NativeForm {
  constructor(content, onSubmit) {
    super(content)
    this.on('submit', (event) => {
      event.preventDefault()
      onSubmit?.(event)
    })
    this.attr('data-ui-form', 'true')
    this.class(ui.tw.form)
  }
}
