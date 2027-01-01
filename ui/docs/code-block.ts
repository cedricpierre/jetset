import { Box, reactive, toValue, type Value, watch } from '../../dist/index.js'
import { highlight } from '../vendor/highlight.js'

class HighlightedCode extends Box {
  readonly source: Value<string>
  readonly syntax: boolean

  constructor(source: Value<string>, syntax: boolean) {
    super('', 'code')
    this.source = source
    this.syntax = syntax
    this.class('hljs language-javascript')
  }

  override onMount() {
    watch(() => {
      const code = String(toValue(this.source))
      const element = this.element
      if (!element) return
      // Highlight.js escapes source text before emitting its own span markup.
      if (this.syntax && 'innerHTML' in element) element.innerHTML = highlight(code)
      else element.textContent = code
    })
  }
}

export class CodeBlock extends Box {
  constructor(source: Value<string>, { language = 'JavaScript' } = {}) {
    const status = reactive('Copy')
    super([
      new Box([
        new Box(language, 'span'),
        new Box(status, 'button')
          .attr('type', 'button')
          .attr('aria-label', 'Copy code')
          .attr('aria-live', 'polite')
          .class('docs-copy')
          .on('click', async () => {
            try {
              await navigator.clipboard.writeText(String(toValue(source)))
              status.value = 'Copied'
            } catch {
              status.value = 'Copy unavailable'
            }
          }),
      ]).class('docs-code-toolbar'),
      new Box(new HighlightedCode(source, language === 'JavaScript'), 'pre'),
    ])
    this.class('docs-code')
  }
}
