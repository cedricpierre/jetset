import { Box } from '../../dist/index.js'
import { UIButton } from './button.js'
import { Form } from './form.js'
import { TextInput } from './input.js'
import { ui } from './theme.js'

export class AuthForm extends Form {
  constructor(onSubmit?: (event: SubmitEvent) => void) {
    super(
      [
        new Box('Sign in', 'h1').class(ui.tw.typography.h2),
        new TextInput('email', '', {
          type: 'email',
          placeholder: 'you@example.com',
        }),
        new TextInput('password', '', {
          type: 'password',
          placeholder: 'Password',
        }),
        new UIButton('Continue', {
          color: 'primary',
          variant: 'solid',
        }).attr('type', 'submit'),
      ],
      onSubmit,
    )
    this.attr('aria-label', 'Sign in')
    this.class([ui.tw.surface.base, 'grid w-full max-w-sm gap-4 p-6'])
  }
}
