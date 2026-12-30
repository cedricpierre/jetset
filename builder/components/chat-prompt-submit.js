import { UIButton } from './button.js'

export class ChatPromptSubmit extends UIButton {
  constructor(onSubmit, { disabled = false } = {}) {
    super('Send', {
      variant: 'primary',
      onClick: onSubmit,
      disabled,
    })
    this.attr('aria-label', 'Send message')
  }
}
