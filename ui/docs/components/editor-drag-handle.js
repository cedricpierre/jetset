import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define(
    'EditorDragHandle()',
    'A draggable handle for an editor block.',
    {},
    () => new UI.EditorDragHandle(),
    'The caller must implement block reordering.',
  ),
}
