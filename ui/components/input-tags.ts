import { Box, type Content, type Value } from '../../dist/index.js'
import { Chip } from './chip.js'
import { TextInput } from './input.js'
import { ui } from './theme.js'

export class InputTags extends Box {
  constructor(name: Value<string>, tags: readonly Content[] = [], onAdd?: (tag: string) => void) {
    super([
      ...tags.map((tag) => new Chip(tag)),
      new TextInput(name, '', {
        placeholder: 'Add a tag',
      }).on('keydown', (event) => {
        if (event.key === 'Enter' && event.target instanceof HTMLInputElement) {
          event.preventDefault()
          onAdd?.(event.target.value)
        }
      }),
    ])
    this.class(ui.tw.inputTags)
  }
}
