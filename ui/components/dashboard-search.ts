import type { Value } from '../../dist/index.js'
import { TextInput } from './input.js'

export class DashboardSearch extends TextInput {
  constructor(value: Value<string> = '') {
    super('search', value, {
      placeholder: 'Search…',
    })
    this.attr('aria-label', 'Search dashboard').attr('type', 'search')
  }
}
