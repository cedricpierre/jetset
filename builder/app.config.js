import { designTokens, ui } from './components/theme.js'

export default Object.freeze({
  theme: {
    colors: [
      'primary',
      'secondary',
      'success',
      'info',
      'warning',
      'error',
    ],
    primaryColor: designTokens.color.primary,
    secondaryColor: designTokens.color.secondary,
    successColor: designTokens.color.success,
    infoColor: designTokens.color.info,
    warningColor: designTokens.color.warning,
    errorColor: designTokens.color.error,
  },
  ui,
})
