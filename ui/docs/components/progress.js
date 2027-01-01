import * as UI from '../../components/index.js'
import { colors, define, flag, keys, number } from '../playground-controls.js'

export default {
  playground: define(
    'Progress(value, { max, min, label, color, size, indeterminate })',
    'Visualize completion with a native progress element.',
    {
      value: number(60, [0, 20, 40, 60, 80, 100]),
      max: number(100, [100, 200]),
      color: colors(),
      size: keys(UI.ui.tw.progress.sizes, 'md'),
      indeterminate: flag(),
    },
    ({ value, ...options }) => new UI.Progress(value, options),
  ),
  api: [
    ['value', 'number | reactive value | getter', 'Current progress.'],
    ['max', 'number (100)', 'Upper bound.'],
    ['min', 'number (0)', 'Lower bound; normalized to the native zero-based range.'],
    ['label', 'string', 'Accessible name.'],
    ['color / size', 'recipe keys', 'Color and height.'],
    ['indeterminate', 'boolean (false)', 'Omit the native value while pending.'],
  ],
  notes:
    'Use indeterminate progress when no meaningful completion fraction exists. The caller owns the progress value.',
  theme: 'ui.tw.progress',
}
