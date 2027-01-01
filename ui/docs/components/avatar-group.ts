import * as UI from '../../components/index.js'
import { define, keys } from '../playground-controls.js'

export default {
  playground: define(
    'AvatarGroup(avatars)',
    'Display a collection of overlapping avatars.',
    {
      size: keys(UI.ui.tw.avatar.sizes, 'md'),
    },
    ({ size }) =>
      new UI.AvatarGroup([
        new UI.Avatar('Ada Lovelace', {
          size,
        }),
        new UI.Avatar('Grace Hopper', {
          size,
          color: 'secondary',
        }),
        new UI.Avatar('Alan Turing', {
          size,
          color: 'info',
        }),
      ]),
  ),
}
