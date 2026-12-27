import { Widget } from '../../dom/src/index.js'
import { DatalistOption } from './datalist-option.js'

export class Datalist extends Widget<HTMLDataListElement> {
  constructor(id: string, suggestions: readonly string[] = []) {
    super(suggestions.map((value) => new DatalistOption(value)), 'datalist')
    this.attr('id', id)
  }
}
