import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Form extends Box {
  constructor(content, onSubmit) {
    super(content, 'form')
    this.on('submit', (event) => {
      event.preventDefault()
      onSubmit?.(event)
    })
    this.attr('novalidate', 'false')
    this.attr('data-ui-form', 'true')
    this.class(ui.tw.form)
  }
}
