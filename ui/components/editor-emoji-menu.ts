import { Box, Button } from '../../dist/index.js'
import { ui } from './theme.js'

export class EditorEmojiMenu extends Box {
  constructor(
    emoji: readonly string[] = ['😀', '✨', '❤️', '🚀'],
    onSelect?: (emoji: string) => void,
  ) {
    super(
      emoji.map((item) =>
        new Button(item)
          .attr('aria-label', item)
          .class(ui.tw.navigation.item)
          .on('click', () => onSelect?.(item)),
      ),
      'div',
    )
    this.attr('aria-label', 'Emoji picker')
    this.class('flex max-w-56 flex-wrap gap-1')
  }
}
