import {
  Box,
  isWritableReactive,
  Select as NativeSelect,
  toValue,
  type Value,
} from '../../dist/index.js'
import type { FieldStyleOptions } from './input.js'
import { ui } from './theme.js'

export type SelectValue = string | number | boolean | null | readonly SelectValue[]
type SelectLabel = Value<string | number | boolean | null>

export type SelectOption =
  | string
  | number
  | boolean
  | null
  | readonly [label: SelectLabel, value: Value<SelectValue>, disabled?: Value<boolean>]
  | { label: SelectLabel; value?: Value<SelectValue>; disabled?: Value<boolean> }

export interface SelectOptions extends FieldStyleOptions {
  placeholder?: Value<string>
  multiple?: Value<boolean>
}

export class Select extends NativeSelect {
  constructor(
    name: Value<string>,
    options: readonly SelectOption[] = [],
    value?: Value<SelectValue>,
    { placeholder = '', multiple = false, ...fieldOptions }: SelectOptions = {},
  ) {
    const placeholderOption = placeholder
      ? new Box(placeholder, 'option')
          .attr('value', '')
          .attr('disabled', true)
          .attr('selected', value === undefined)
      : undefined
    const isMultiple = toValue(multiple)
    const choices: { nativeOption: Box; optionValue: Value<SelectValue> }[] | undefined =
      !isMultiple && value !== undefined ? [] : undefined
    const nativeOptions = options.map((option) => {
      const [label, optionValue, optionDisabled] =
        option !== null && typeof option === 'object'
          ? 'label' in option
            ? ([option.label, option.value ?? option.label, option.disabled] as const)
            : option
          : ([option, option, false] as const)
      const nativeOption = new Box(() => String(toValue(label)), 'option')
        .attr('value', () => String(toValue(optionValue)))
        .attr('disabled', optionDisabled ?? false)
      choices?.push({ nativeOption, optionValue })
      return nativeOption
    })
    if (placeholderOption) nativeOptions.unshift(placeholderOption)
    if (isMultiple) {
      // Native multiple selects store string values, while single selects keep the option's value.
      super(name, nativeOptions, value as Value<readonly string[]> | undefined, { multiple: true })
    } else {
      super(name, nativeOptions)
    }

    if (choices && value !== undefined) {
      this.bindSelection(
        // Keep writable refs intact; one-way bindings still need to track the option values.
        isWritableReactive(value) ? value : () => toValue(value),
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
          if (matchingOption instanceof HTMLOptionElement) {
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
