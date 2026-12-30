import { Box } from '../../dist/index.js'
import { UIButton } from './button.js'
import { Form } from './form.js'
import { TextInput } from './input.js'
import { ui } from './theme.js'

export class AuthForm extends Form {
  constructor(onSubmit) {
    super(
      [
        new Box('Sign in', 'h1').style(ui.typography.h2),
        new TextInput('email', '', {
          type: 'email',
          placeholder: 'you@example.com',
        }),
        new TextInput('password', '', {
          type: 'password',
          placeholder: 'Password',
        }),
        new UIButton('Continue', {
          variant: 'primary',
          onClick: onSubmit,
        }),
      ],
      onSubmit,
    )
    this.attr('aria-label', 'Sign in')
    this.style({
      ...ui.surface.base,
      padding: '1.5rem',
      width: 'min(100%, 24rem)',
    })
  }
}
