import { Widget } from '../../dom/src/index.js'

export class Datalist extends Widget<HTMLDataListElement> {
  constructor(id: string, suggestions: readonly string[] = []) {
    super([], 'datalist')
    this.attr('id', id)
    // Keep the constructor's snapshot of the suggestions across remounts.
    this.bind(
      [
        ...suggestions,
      ],
      (element, values) => {
        const options = element.ownerDocument.createDocumentFragment()
        for (const value of values) {
          const option = element.ownerDocument.createElement('option')
          option.value = value
          option.textContent = value
          options.append(option)
        }
        element.append(options)
      },
    )
  }
}
