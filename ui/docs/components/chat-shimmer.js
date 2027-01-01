import * as UI from '../../components/index.js'
import { define } from '../playground-controls.js'

export default {
  playground: define(
    'ChatShimmer()',
    'A compact loading placeholder for a pending response.',
    {},
    () => new UI.ChatShimmer(),
  ),
}
