import * as UI from '../../components/index.js'
import { choice, define } from '../playground-controls.js'

export default {
  playground: define(
    'Skeleton({ width, height, radius })',
    'A placeholder while content is loading.',
    {
      width: choice('100%', ['25%', '50%', '75%', '100%']),
      height: choice('3rem', ['1rem', '2rem', '3rem', '6rem']),
      radius: choice('0.5rem', ['0', '0.5rem', '1rem', '9999px']),
    },
    (props) => new UI.Skeleton(props),
  ),
  api: [
    ['width', 'CSS length (100%)', 'Placeholder width.'],
    ['height', 'CSS length (1rem)', 'Placeholder height.'],
    ['radius', 'CSS length', 'Corner radius; defaults to the small radius token.'],
  ],
  notes:
    'Skeletons are hidden from assistive technology. Announce loading on the containing region when necessary.',
  theme: 'ui.tw.skeleton',
}
