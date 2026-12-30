import { UIButton } from './button.js'

export class ChatPromptSubmit extends UIButton {
  constructor(onSubmit, { disabled = false } = {}) {
    super('Send', {
      color: 'primary',
      variant: 'solid',
      onClick: onSubmit,
      disabled,
    })
    this.attr('aria-label', 'Send message')
  }
}
