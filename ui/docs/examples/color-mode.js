import { Box, reactive } from '../../../dist/index.js'
import * as UI from '../../components/index.js'
import { choice, colors, define, flag, keys, text } from './controls.js'

export const colorMode = {
  ColorModeAvatar: define(
    'ColorModeAvatar(name, options)',
    'An avatar exposed as a color-mode adapter.',
    {
      name: text('Ada Lovelace'),
      color: colors(),
      size: keys(UI.ui.tw.avatar.sizes, 'lg'),
    },
    ({ name, ...options }) => new UI.ColorModeAvatar(name, options),
    'This currently inherits Avatar without switching image sources automatically.',
  ),
  ColorModeButton: define(
    'ColorModeButton(onToggle, mode?)',
    'An action labeled for the supplied appearance mode.',
    {
      mode: choice('dark', ['dark', 'light'], true),
    },
    ({ mode }) => {
      const switched = reactive(false)
      return new Box([
        new UI.ColorModeButton(() => {
          switched.value = !switched.value
        }, mode),
        new UI.Paragraph(() => (switched.value ? 'Toggle requested' : '')),
      ]).class('grid gap-3')
    },
    'The caller owns mode changes.',
  ),
  ColorModeImage: define(
    'ColorModeImage(lightSrc, darkSrc, alt?)',
    'Provide light and dark image sources as metadata.',
    {
      alt: text('Jetset brand artwork'),
    },
    ({ alt }) => new UI.ColorModeImage('./docs/jetset-mark.png', './docs/jetset-mark.png', alt),
    'The current implementation uses darkSrc for src and exposes lightSrc as a data attribute.',
  ),
  ColorModeSelect: define(
    'ColorModeSelect(value?, onChange)',
    'Choose light, dark or system appearance.',
    {
      value: choice('dark', ['light', 'dark', 'system']),
    },
    ({ value }) => new UI.ColorModeSelect(value),
  ),
  ColorModeSwitch: define(
    'ColorModeSwitch(isDark, onToggle)',
    'Toggle a caller-owned dark-mode setting.',
    {
      isDark: flag(true),
    },
    ({ isDark }) => new UI.ColorModeSwitch(isDark),
  ),
  LocaleSelect: define(
    'LocaleSelect(value, locales, onChange)',
    'Choose a locale from a list of options.',
    {
      value: choice('en', ['en', 'fr', 'es']),
    },
    ({ value }) =>
      new UI.LocaleSelect(value, [
        ['English', 'en'],
        ['Français', 'fr'],
        ['Español', 'es'],
      ]),
  ),
  ThemeSwitcher: define(
    'ThemeSwitcher(content, theme?)',
    'Apply a scoped light or dark styling class.',
    {
      theme: choice('dark', ['dark', 'light']),
      content: text('Theme preview'),
    },
    ({ content, theme }) => new UI.ThemeSwitcher(new Box(content).class('p-8'), theme),
  ),
}
