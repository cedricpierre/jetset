import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'PageHero(title, description, actions?)',
    'A large introductory section for an application or product.',
    {
      title: text('Build something great'),
      description: text('Native widgets, reactive interfaces, zero virtual DOM.'),
    },
    ({ title, description }) =>
      new UI.PageHero(title, description, [
        new UI.Button('Get started'),
        new UI.Button('Learn more', {
          variant: 'outline',
        }),
      ]),
  ),
}
