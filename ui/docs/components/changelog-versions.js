import * as UI from '../../components/index.js'
import { define, text } from '../playground-controls.js'

export default {
  playground: define(
    'ChangelogVersions(versions)',
    'List several release notes.',
    {
      version: text('v0.1.0'),
    },
    ({ version }) =>
      new UI.ChangelogVersions([
        new UI.ChangelogVersion(version, 'January 2027', 'New documentation.'),
        new UI.ChangelogVersion('v0.0.1', 'December 2026', 'Initial release.'),
      ]),
  ),
}
