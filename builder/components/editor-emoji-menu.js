import { Box, Button } from '../../dist/index.js'
import { ui } from './theme.js'

export class EditorEmojiMenu extends Box {
  constructor(
    emoji = [
      '😀',
      '✨',
      '❤️',
      '🚀',
    ],
    onSelect,
  ) {
    super(
      emoji.map((item) =>
        new Button(item)
          .attr('aria-label', item)
          .style(ui.navigation.item)
          .on('click', () => onSelect?.(item)),
      ),
      'div',
    )
    this.attr('aria-label', 'Emoji picker')
    this.style({
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.25rem',
      maxWidth: '14rem',
    })
  }
}
