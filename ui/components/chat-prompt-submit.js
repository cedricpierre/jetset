import { UIButton } from './button.js'

export class ChatPromptSubmit extends UIButton {
  constructor(onSubmit, { disabled = false } = {}) {
    super('Send', {
      color: 'primary',
      variant: 'solid',
      disabled,
    })
    if (onSubmit) this.on('click', onSubmit)
    this.attr('aria-label', 'Send message')
  }
}
