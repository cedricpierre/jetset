import { expect, test } from 'bun:test'

import { ui } from '../components/theme.js'

test('only the selected icon size supplies its dimensions', () => {
  const { base, sizes } = ui.tw.icon
  expect(base).not.toMatch(/\b(?:size|w|h)-/)
  expect(Object.keys(sizes).sort()).toEqual(Object.keys(ui.tw.button.sizes).sort())
  for (const classes of Object.values(sizes)) {
    expect(classes).toMatch(/^size-\S+$/)
  }
})

test('only outline button variants supply a border width and its color', () => {
  const { base, colors } = ui.tw.button
  expect(base.split(' ').filter((name) => /^border(?:-|$)/.test(name))).toEqual([])

  for (const [color, variants] of Object.entries(colors)) {
    const borderColor = color === 'neutral' ? 'border-line' : `border-${color}/50`
    expect(variants.outline.split(' ').filter((name) => /^border(?:-|$)/.test(name))).toEqual([
      'border',
      borderColor,
    ])

    for (const [variant, classes] of Object.entries(variants)) {
      if (variant !== 'outline') expect(classes.split(' ')).not.toContain('border')
    }
  }
})
