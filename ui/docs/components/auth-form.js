import { Box } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'AuthForm(onSubmit)',
    'A native sign-in form with email and password inputs.',
    {
      status: text(''),
    },
    ({ status }) =>
      new Box([
        new UI.AuthForm(() => {
          status.value = 'Submitted'
        }),
        new UI.Paragraph(status),
      ]).class('grid gap-3'),
    'The caller handles authentication; no account or network request is performed.',
  ),
}
