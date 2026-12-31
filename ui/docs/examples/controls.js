import { ui } from '../../components/index.js'

export const text = (initial) => ({
  initial,
})
export const choice = (initial, values, structural = false) => ({
  initial,
  values,
  structural,
})
export const flag = (initial = false, structural = false) =>
  choice(initial, [false, true], structural)
export const number = (initial, values, structural = false) => choice(initial, values, structural)
export const keys = (recipe, initial) => choice(initial, Object.keys(recipe))
export const colors = (initial = 'primary') => keys(ui.tw.button.colors, initial)
export const sizes = (initial = 'md') => keys(ui.tw.button.sizes, initial)
export const orientation = (initial = 'horizontal') => choice(initial, ['horizontal', 'vertical'])
export const field = () => ({
  color: colors(),
  variant: keys(ui.tw.field.variants, 'outline'),
  size: sizes(),
  disabled: flag(),
  invalid: flag(),
  highlight: flag(),
})
export const define = (signature, description, controls, create, notes) => ({
  signature,
  description,
  controls,
  create,
  notes,
})
