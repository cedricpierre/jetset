const color = {
  canvas: '#101113',
  surface: '#17191c',
  raised: '#202327',
  subtle: '#292d32',
  line: '#343940',
  text: '#f4f4f5',
  muted: '#a1a1aa',
  faint: '#71717a',
  primary: '#34d399',
  primaryHover: '#6ee7b7',
  primarySoft: '#12352b',
  secondary: '#a78bfa',
  success: '#34d399',
  info: '#38bdf8',
  warning: '#fbbf24',
  error: '#fb7185',
  white: '#ffffff',
  black: '#09090b',
}

const radius = {
  small: '0.5rem',
  control: '0.65rem',
  card: '0.9rem',
  large: '1.25rem',
  pill: '9999px',
}

const font = {
  sans: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
}

const focus = {
  outline: `2px solid ${color.primary}`,
  outlineOffset: '2px',
}

export const designTokens = Object.freeze({
  color,
  radius,
  font,
  focus,
  space: {
    xsmall: '0.35rem',
    small: '0.65rem',
    medium: '1rem',
    large: '1.5rem',
    xlarge: '2rem',
  },
  shadow: {
    card: '0 12px 35px rgb(0 0 0 / 0.22)',
    overlay: '0 24px 80px rgb(0 0 0 / 0.5)',
  },
})

export const ui = Object.freeze({
  button: {
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: designTokens.space.small,
      minHeight: '2.5rem',
      padding: '0.55rem 0.9rem',
      border: `1px solid ${color.line}`,
      borderRadius: radius.control,
      backgroundColor: color.raised,
      color: color.text,
      font: `600 0.875rem/1 ${font.sans}`,
      cursor: 'pointer',
      transition: 'background-color 140ms ease, border-color 140ms ease, transform 140ms ease',
    },
    variants: {
      primary: {
        backgroundColor: color.primary,
        borderColor: color.primary,
        color: color.black,
      },
      secondary: {
        backgroundColor: color.primarySoft,
        borderColor: color.primarySoft,
        color: color.primaryHover,
      },
      outline: {
        backgroundColor: 'transparent',
        borderColor: color.line,
        color: color.text,
      },
      ghost: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        color: color.muted,
      },
      danger: {
        backgroundColor: '#3a2026',
        borderColor: '#5d2b37',
        color: color.error,
      },
    },
    sizes: {
      small: {
        minHeight: '2rem',
        padding: '0.4rem 0.7rem',
        fontSize: '0.75rem',
      },
      medium: {
        minHeight: '2.5rem',
        padding: '0.55rem 0.9rem',
        fontSize: '0.875rem',
      },
      large: {
        minHeight: '3rem',
        padding: '0.7rem 1.15rem',
        fontSize: '1rem',
      },
    },
  },
  surface: {
    base: {
      backgroundColor: color.surface,
      color: color.text,
      border: `1px solid ${color.line}`,
      borderRadius: radius.card,
    },
    card: {
      padding: designTokens.space.large,
      boxShadow: designTokens.shadow.card,
    },
    inset: {
      backgroundColor: color.canvas,
      borderColor: color.line,
    },
  },
  text: {
    heading: {
      color: color.text,
      fontFamily: font.sans,
      fontWeight: '650',
      letterSpacing: '-0.035em',
    },
    body: {
      color: color.muted,
      fontFamily: font.sans,
      lineHeight: '1.65',
    },
    label: {
      color: color.text,
      font: `500 0.8125rem/1.4 ${font.sans}`,
    },
    code: {
      color: color.primaryHover,
      fontFamily: font.mono,
      fontSize: '0.8rem',
    },
  },
  field: {
    base: {
      width: '100%',
      minHeight: '2.6rem',
      padding: '0.6rem 0.8rem',
      border: `1px solid ${color.line}`,
      borderRadius: radius.control,
      backgroundColor: color.canvas,
      color: color.text,
      font: `400 0.875rem/1.4 ${font.sans}`,
      outline: 'none',
    },
    focus: {
      borderColor: color.primary,
      boxShadow: `0 0 0 3px ${color.primary}25`,
    },
    invalid: {
      borderColor: color.error,
      color: color.error,
    },
  },
  badge: {
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.35rem',
      padding: '0.25rem 0.55rem',
      borderRadius: radius.pill,
      backgroundColor: color.raised,
      color: color.muted,
      font: `600 0.7rem/1 ${font.sans}`,
    },
    primary: {
      backgroundColor: color.primarySoft,
      color: color.primaryHover,
    },
    success: {
      backgroundColor: '#12352b',
      color: color.success,
    },
    warning: {
      backgroundColor: '#3a2b11',
      color: color.warning,
    },
    error: {
      backgroundColor: '#3a2026',
      color: color.error,
    },
    info: {
      backgroundColor: '#112c3a',
      color: color.info,
    },
  },
  alert: {
    info: {
      borderColor: `${color.info}55`,
      backgroundColor: '#112c3a',
      color: color.info,
    },
    success: {
      borderColor: `${color.success}55`,
      backgroundColor: '#12352b',
      color: color.success,
    },
    warning: {
      borderColor: `${color.warning}55`,
      backgroundColor: '#3a2b11',
      color: color.warning,
    },
    error: {
      borderColor: `${color.error}55`,
      backgroundColor: '#3a2026',
      color: color.error,
    },
    primary: {
      borderColor: `${color.primary}55`,
      backgroundColor: color.primarySoft,
      color: color.primaryHover,
    },
  },
  avatar: {
    base: {
      display: 'inline-grid',
      placeItems: 'center',
      overflow: 'hidden',
      borderRadius: radius.pill,
      backgroundColor: color.raised,
      color: color.primary,
      fontWeight: '700',
      fontSize: '0.8rem',
    },
  },
  chip: {
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.3rem 0.6rem',
      border: `1px solid ${color.line}`,
      borderRadius: radius.pill,
      backgroundColor: color.raised,
      color: color.text,
      fontSize: '0.75rem',
    },
  },
  separator: {
    horizontal: {
      width: '100%',
      height: '1px',
      backgroundColor: color.line,
    },
    vertical: {
      width: '1px',
      alignSelf: 'stretch',
      backgroundColor: color.line,
    },
  },
  skeleton: {
    base: {
      borderRadius: radius.small,
      background: `linear-gradient(90deg, ${color.raised}, ${color.subtle}, ${color.raised})`,
      backgroundSize: '200% 100%',
      animation: 'jetset-ui-shimmer 1.5s ease-in-out infinite',
    },
  },
  checkbox: {
    base: {
      width: '1rem',
      height: '1rem',
      accentColor: color.primary,
      cursor: 'pointer',
    },
  },
  radio: {
    base: {
      width: '1rem',
      height: '1rem',
      accentColor: color.primary,
    },
  },
  switch: {
    base: {
      display: 'inline-flex',
      padding: '0.2rem',
      borderRadius: radius.pill,
      cursor: 'pointer',
    },
    on: {
      backgroundColor: color.primary,
    },
    off: {
      backgroundColor: color.subtle,
    },
  },
  fieldGroup: {
    base: {
      display: 'grid',
      gap: '0.45rem',
    },
    hint: {
      fontSize: '0.75rem',
    },
  },
  empty: {
    base: {
      ...uiSurface(),
      display: 'grid',
      justifyItems: 'center',
      textAlign: 'center',
      padding: '2.5rem',
    },
  },
  user: {
    base: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    identity: {
      display: 'grid',
      gap: '0.2rem',
    },
  },
  breadcrumb: {
    base: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '0.25rem',
    },
    separator: {
      color: color.faint,
    },
  },
  tabs: {
    base: navigationMenu(),
    item: {
      ...uiNavigationItem(),
      padding: '0.55rem 0.75rem',
    },
  },
  pagination: {
    base: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '0.3rem',
    },
  },
  table: {
    base: {
      width: '100%',
      borderCollapse: 'collapse',
      color: color.text,
    },
    cell: {
      padding: '0.75rem',
      textAlign: 'left',
      borderBottom: `1px solid ${color.line}`,
    },
  },
  slider: {
    base: {
      width: '100%',
      accentColor: color.primary,
      cursor: 'pointer',
    },
  },
  tooltip: {
    base: {
      position: 'relative',
      display: 'inline-flex',
      cursor: 'help',
      textDecoration: 'underline dotted',
      textUnderlineOffset: '0.2em',
      textDecorationColor: color.faint,
    },
  },
  popover: {
    base: {
      position: 'relative',
      width: 'fit-content',
    },
  },
  drawer: {
    base: {
      position: 'fixed',
      insetBlock: '0',
      zIndex: '50',
      width: 'min(90vw, 24rem)',
      padding: '1.5rem',
      overflow: 'auto',
      backgroundColor: color.surface,
      color: color.text,
      border: `1px solid ${color.line}`,
      boxShadow: designTokens.shadow.overlay,
    },
  },
  toast: {
    base: {
      ...uiSurface(),
      position: 'fixed',
      right: '1.25rem',
      bottom: '1.25rem',
      zIndex: '100',
      width: 'min(22rem, calc(100vw - 2.5rem))',
      padding: '1rem',
      boxShadow: designTokens.shadow.overlay,
    },
  },
  stepper: {
    base: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '1rem',
      padding: '0',
      listStyle: 'none',
    },
    number: {
      display: 'grid',
      placeItems: 'center',
      width: '1.75rem',
      height: '1.75rem',
      borderRadius: radius.pill,
    },
    active: {
      backgroundColor: color.primary,
      color: color.black,
    },
    inactive: {
      backgroundColor: color.raised,
      color: color.muted,
    },
    step: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.6rem',
    },
  },
  timeline: {
    base: {
      margin: '0',
      padding: '0',
      listStyle: 'none',
    },
    item: {
      display: 'grid',
      gap: '0.25rem',
      padding: '0 0 1.25rem 1rem',
      borderLeft: `1px solid ${color.line}`,
    },
    time: {
      color: color.faint,
      fontSize: '0.75rem',
    },
  },
  form: {
    base: {
      display: 'grid',
      gap: '1rem',
    },
  },
  layout: {
    app: {
      minHeight: '100vh',
      backgroundColor: color.canvas,
      color: color.text,
      fontFamily: font.sans,
    },
    page: {
      width: 'min(100% - 2rem, 76rem)',
      marginInline: 'auto',
    },
    stack: {
      display: 'flex',
      flexDirection: 'column',
      gap: designTokens.space.medium,
    },
    row: {
      display: 'flex',
      alignItems: 'center',
      gap: designTokens.space.small,
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 16rem), 1fr))',
      gap: designTokens.space.medium,
    },
  },
  navigation: {
    item: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: designTokens.space.small,
      padding: '0.55rem 0.75rem',
      border: '1px solid transparent',
      borderRadius: radius.control,
      color: color.muted,
      cursor: 'pointer',
    },
    active: {
      backgroundColor: color.primarySoft,
      borderColor: `${color.primary}40`,
      color: color.primaryHover,
    },
    menu: {
      display: 'flex',
      alignItems: 'center',
      gap: designTokens.space.xsmall,
      padding: designTokens.space.xsmall,
      backgroundColor: color.surface,
      border: `1px solid ${color.line}`,
      borderRadius: radius.card,
    },
  },
  overlay: {
    backdrop: {
      position: 'fixed',
      inset: '0',
      zIndex: '50',
      display: 'grid',
      placeItems: 'center',
      padding: designTokens.space.large,
      backgroundColor: 'rgb(0 0 0 / 0.65)',
    },
    panel: {
      width: 'min(100%, 34rem)',
      maxHeight: 'min(85vh, 48rem)',
      overflow: 'auto',
      padding: designTokens.space.large,
      backgroundColor: color.surface,
      color: color.text,
      border: `1px solid ${color.line}`,
      borderRadius: radius.large,
      boxShadow: designTokens.shadow.overlay,
    },
    dialog: {
      ...uiOverlayPanel(),
      margin: 'auto',
    },
    drawer: {
      ...uiOverlayPanel(),
      position: 'fixed',
      insetBlock: '0',
      width: 'min(90vw, 24rem)',
      borderRadius: '0',
    },
    popover: uiOverlayPanel(),
    toast: uiSurface(),
  },
  typography: {
    h1: {
      ...uiHeading(2.5),
      fontSize: '2.5rem',
    },
    h2: {
      ...uiHeading(1.875),
      fontSize: '1.875rem',
    },
    h3: {
      ...uiHeading(1.375),
      fontSize: '1.375rem',
    },
    h4: {
      ...uiHeading(1.125),
      fontSize: '1.125rem',
    },
    h5: {
      ...uiHeading(1),
      fontSize: '1rem',
    },
    h6: {
      ...uiHeading(0.875),
      fontSize: '0.875rem',
    },
    p: {
      color: color.muted,
      fontFamily: font.sans,
      lineHeight: '1.65',
      margin: '0 0 1rem',
    },
    blockquote: {
      margin: '1.5rem 0',
      padding: '0.25rem 0 0.25rem 1rem',
      borderLeft: `3px solid ${color.primary}`,
      color: color.muted,
    },
    code: {
      padding: '0.15rem 0.35rem',
      borderRadius: radius.small,
      backgroundColor: color.raised,
      color: color.primaryHover,
      fontFamily: font.mono,
      fontSize: '0.8rem',
    },
    pre: {
      padding: designTokens.space.medium,
      overflow: 'auto',
      border: `1px solid ${color.line}`,
      borderRadius: radius.card,
      backgroundColor: color.black,
      color: color.primaryHover,
      fontFamily: font.mono,
      fontSize: '0.8rem',
    },
    list: {
      display: 'grid',
      gap: '0.4rem',
      paddingInlineStart: '1.4rem',
      color: color.muted,
      lineHeight: '1.65',
    },
    small: {
      color: color.muted,
      fontSize: '0.8rem',
      lineHeight: '1.5',
    },
    mark: {
      padding: '0.1rem 0.25rem',
      borderRadius: radius.small,
      backgroundColor: '#594516',
      color: color.warning,
    },
    del: {
      color: color.faint,
      textDecorationColor: color.error,
    },
    image: {
      margin: '1.5rem 0',
      color: color.muted,
    },
    link: {
      color: color.primaryHover,
      textDecorationColor: color.primary,
      textUnderlineOffset: '0.2em',
    },
  },
})

function uiSurface() {
  return {
    backgroundColor: color.surface,
    color: color.text,
    border: `1px solid ${color.line}`,
    borderRadius: radius.card,
  }
}

function uiOverlayPanel() {
  return {
    width: 'min(100%, 34rem)',
    maxHeight: 'min(85vh, 48rem)',
    overflow: 'auto',
    padding: designTokens.space.large,
    backgroundColor: color.surface,
    color: color.text,
    border: `1px solid ${color.line}`,
    borderRadius: radius.large,
    boxShadow: designTokens.shadow.overlay,
  }
}

function uiNavigationItem() {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: designTokens.space.small,
    padding: '0.55rem 0.75rem',
    border: '1px solid transparent',
    borderRadius: radius.control,
    color: color.muted,
    cursor: 'pointer',
  }
}

function navigationMenu() {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: designTokens.space.xsmall,
    padding: designTokens.space.xsmall,
    backgroundColor: color.surface,
    border: `1px solid ${color.line}`,
    borderRadius: radius.card,
  }
}

function uiHeading(size) {
  return {
    color: color.text,
    fontFamily: font.sans,
    fontSize: `${size}rem`,
    fontWeight: '650',
    letterSpacing: '-0.035em',
    lineHeight: '1.15',
  }
}

export function installTheme() {
  const root = document.documentElement
  for (const [name, value] of Object.entries(color))
    root.style.setProperty(`--ui-color-${name}`, value)
  root.style.setProperty('--ui-radius-control', radius.control)
  root.style.setProperty('--ui-radius-card', radius.card)
  root.style.setProperty('--ui-font-sans', font.sans)
  root.style.setProperty('--ui-font-mono', font.mono)
  document.body.style.margin = '0'
  document.body.style.backgroundColor = color.canvas
}
