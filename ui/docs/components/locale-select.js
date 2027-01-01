import * as UI from '../../components/index.js'
import { choice, define } from '../playground-controls.js'

export default {
  playground: define(
    'LocaleSelect(value, locales, onChange)',
    'Choose a locale from a list of options.',
    {
      value: choice('en', ['en', 'fr', 'es']),
    },
    ({ value }) =>
      new UI.LocaleSelect(value, [
        ['English', 'en'],
        ['Français', 'fr'],
        ['Español', 'es'],
      ]),
  ),
}
