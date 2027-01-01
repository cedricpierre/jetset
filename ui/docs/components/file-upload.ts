import * as UI from '../../components/index.js'
import { choice, define, field, flag } from '../playground-controls.js'

export default {
  playground: define(
    'FileUpload(name, { accept, multiple, required, ...fieldOptions })',
    'Choose local files with the native file input.',
    {
      accept: choice('*/*', ['*/*', 'image/*', 'application/pdf']),
      multiple: flag(),
      required: flag(),
      ...field(),
    },
    (props) => new UI.FileUpload('files', props),
  ),
}
