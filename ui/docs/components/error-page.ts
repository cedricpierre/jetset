import * as UI from '../../components/index.js'
import { choice, define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ErrorPage({ code, title, description, action })',
    'Present an error with an optional recovery action.',
    {
      code: choice('404', ['403', '404', '500']),
      title: text('Page not found'),
      description: text('The requested resource is unavailable.'),
    },
    (props) =>
      new UI.ErrorPage({
        ...props,
        action: new UI.Button('Go back'),
      }),
  ),
}
