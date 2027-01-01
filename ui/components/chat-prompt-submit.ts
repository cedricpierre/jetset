import type { Value } from '../../dist/index.js'
import { UIButton } from './button.js'

export class ChatPromptSubmit extends UIButton {
  constructor(
    onSubmit?: (event: MouseEvent) => void,
    { disabled = false }: { disabled?: Value<boolean> } = {},
  ) {
    super('Send', {
      color: 'primary',
      variant: 'solid',
      disabled,
    })
    if (onSubmit) this.on('click', onSubmit)
    this.attr('aria-label', 'Send message')
  }
}
