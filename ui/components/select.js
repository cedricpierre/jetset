import { Box, isReactive, Select as NativeSelect, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Select extends NativeSelect {
  constructor(
    name,
    options = [],
    value,
    { placeholder = '', multiple = false, ...fieldOptions } = {},
  ) {
    const placeholderOption = placeholder
      ? new Box(placeholder, 'option')
          .attr('value', '')
          .attr('disabled', true)
          .attr('selected', value === undefined)
      : undefined
    const isMultiple = toValue(multiple)
    const choices = !isMultiple && value !== undefined ? [] : undefined
    const nativeOptions = options.map((option) => {
      const [label, optionValue, optionDisabled] = Array.isArray(option)
        ? option
        : option !== null && typeof option === 'object'
          ? [option.label, option.value ?? option.label, option.disabled]
          : [option, option, false]
      const nativeOption = new Box(
        isReactive(label) || typeof label === 'function'
          ? () => String(toValue(label))
          : String(label),
        'option',
      )
        .attr(
          'value',
          isReactive(optionValue) || typeof optionValue === 'function'
            ? () => String(toValue(optionValue))
            : String(optionValue),
        )
        .attr('disabled', optionDisabled ?? false)
      choices?.push({ nativeOption, optionValue })
      return nativeOption
    })
    if (placeholderOption) nativeOptions.unshift(placeholderOption)
    super(name, nativeOptions, isMultiple ? value : undefined, { multiple: isMultiple })

    if (choices) {
      const hasReactiveOptions = choices.some(
        ({ optionValue }) => isReactive(optionValue) || typeof optionValue === 'function',
      )
      this.bindSelection(
        hasReactiveOptions && !isReactive(value) && typeof value !== 'function'
          ? () => value
          : value,
        (element, selection) => {
          if (selection === undefined) return
          // Match the source value without changing the text submitted by the form.
          const currentOption = element.selectedOptions[0]
          let matchingOption = selection === '' ? placeholderOption?.element : undefined
          for (const { nativeOption, optionValue } of choices) {
            const candidate = toValue(optionValue)
            const matches =
              Object.is(selection, candidate) ||
              (Array.isArray(selection) &&
                Array.isArray(candidate) &&
                selection.length === candidate.length &&
                selection.findIndex((item, index) => !Object.is(item, candidate[index])) === -1)
            const option = nativeOption.element
            if (!matches || !option || !element.contains(option)) continue
            if (option === currentOption) return
            matchingOption ??= option
          }
          if (matchingOption) {
            if (matchingOption !== currentOption) matchingOption.selected = true
          } else if (element.selectedIndex !== -1) {
            element.selectedIndex = -1
          }
        },
        (element) => {
          const selectedOption = element.selectedOptions[0]
          const choice =
            selectedOption &&
            choices.find(({ nativeOption }) => nativeOption.element === selectedOption)
          return choice ? toValue(choice.optionValue) : element.value
        },
      )
    }
    const {
      color = 'primary',
      variant = 'outline',
      size = 'md',
      invalid = false,
      disabled = false,
      highlight = false,
    } = fieldOptions
    this.style({ paddingRight: '1rem' })
    this.class([
      ui.tw.field.base,
      () => ui.tw.field.variants[toValue(variant)],
      () => ui.tw.field.sizes[toValue(size)],
      () => ui.tw.field.colors[toValue(color)],
      { [ui.tw.field.invalid]: invalid },
      { [ui.tw.field.disabled]: disabled },
      { ['ring-4 ring-primary/15']: highlight },
    ])
      .attr('disabled', disabled)
      .attr('aria-invalid', invalid)
      .data('color', color)
      .data('variant', variant)
      .data('size', size)
    this.attr('aria-required', null)
  }
}
