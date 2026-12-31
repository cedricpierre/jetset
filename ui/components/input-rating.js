import { Box, isWritableReactive, toValue } from '../../dist/index.js'
import { combineOptions, interactiveState, mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class InputRating extends Box {
  constructor(
    value = 0,
    { max = 5, onChange, label = 'Rating', disabled = false, readOnly = false, size = 'md' } = {},
  ) {
    const state = interactiveState(value)
    const resolvedSize = recipeKey(size, ui.tw.rating.sizes, 'md')
    const unavailable = combineOptions(disabled, readOnly, (off, locked) => off || locked)
    super(
      Array.from(
        {
          length: max,
        },
        (_, index) =>
          new Box(
            mapOption(state, (value) => (index < value ? '★' : '☆')),
            'button',
          )
            .attr('type', 'button')
            .attr('aria-label', `${index + 1} of ${max}`)
            .attr(
              'aria-pressed',
              mapOption(state, (value) => index < value),
            )
            .attr('disabled', unavailable)
            .class([
              ui.tw.button.base,
              'px-1 py-0.5',
              mapOption(resolvedSize, (key) => ui.tw.rating.sizes[key]),
              mapOption(state, (value) =>
                index < value ? ui.tw.rating.active : ui.tw.rating.inactive,
              ),
              mapOption(disabled, (value) => (value ? ui.tw.switch.disabled : '')),
            ])
            .on('click', () => {
              if (toValue(unavailable)) return
              if (isWritableReactive(state)) state.value = index + 1
              onChange?.(index + 1)
            }),
      ),
      'div',
    )
    this.attr('role', 'group').attr('aria-label', label)
    this.attr(
      'data-readonly',
      mapOption(readOnly, (value) => (value ? 'true' : null)),
    )
    this.attr('data-size', resolvedSize)
    this.class(ui.tw.rating.base)
  }
}
