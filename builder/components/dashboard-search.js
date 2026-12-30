import { TextInput } from './input.js'

export class DashboardSearch extends TextInput {
  constructor(value = '') {
    super('search', value, {
      placeholder: 'Search…',
    })
    this.attr('aria-label', 'Search dashboard').attr('type', 'search')
  }
}
