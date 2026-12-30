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
  tw: {
    layout: {
      page: 'mx-auto w-full max-w-7xl px-6',
      stack: 'flex flex-col gap-4',
      row: 'flex flex-wrap items-center gap-3',
      grid: 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3',
      app: 'min-h-screen bg-canvas font-sans text-text',
    },
    icon: {
      base: 'inline-grid size-[1em] shrink-0 place-items-center font-bold leading-none text-primary',
      sizes: {
        sm: 'size-3.5',
        md: 'size-4',
        lg: 'size-5',
      },
    },
    form: 'grid gap-4 font-sans text-sm text-muted',
    header: 'flex min-h-16 items-center justify-between gap-4 border-b border-line',
    footer: 'mx-auto w-full max-w-7xl border-t border-line py-6 text-muted',
    sidebar: {
      base: 'shrink-0 border-r border-line bg-surface p-4',
      sizes: {
        '14rem': 'w-56',
        '15rem': 'w-60',
        '16rem': 'w-64',
        '18rem': 'w-72',
      },
    },
    kbd: 'inline-block rounded-small border border-line bg-raised px-2 py-1 font-mono text-xs text-muted',
    fieldGroup: {
      base: 'grid min-w-0 gap-2',
      label: 'font-sans text-sm font-medium text-text',
      hint: 'text-xs text-muted',
      error: 'text-xs text-error',
    },
    radioGroup: {
      base: 'grid min-w-0 gap-3 border-0 p-0',
      horizontal: 'flex flex-wrap items-center',
      item: 'flex items-center gap-2.5 rounded-control border border-line bg-surface px-3 py-2.5',
      card: 'items-start px-4 py-4',
      copy: 'grid gap-1',
      description: 'm-0 text-sm text-muted',
      disabled: 'cursor-not-allowed opacity-50',
    },
    separator: {
      horizontal: 'h-px w-full bg-line',
      vertical: 'w-px self-stretch bg-line',
    },
    typography: {
      h1: 'font-sans text-5xl font-semibold tracking-tight text-text',
      h2: 'font-sans text-3xl font-semibold tracking-tight text-text',
      h3: 'font-sans text-2xl font-semibold tracking-tight text-text',
      h4: 'font-sans text-xl font-semibold tracking-tight text-text',
      h5: 'font-sans text-lg font-semibold tracking-tight text-text',
      h6: 'font-sans text-base font-semibold tracking-tight text-text',
      p: 'my-3 font-sans leading-relaxed text-muted',
      blockquote: 'my-4 border-l-2 border-primary pl-4 text-muted',
      code: 'rounded-small bg-raised px-1.5 py-0.5 font-mono text-sm text-primary',
      pre: 'overflow-auto rounded-card border border-line bg-canvas p-4 font-mono text-sm text-text',
      list: 'grid gap-2 pl-6 leading-relaxed text-muted',
      small: 'text-xs leading-relaxed text-muted',
      mark: 'rounded-sm bg-warning/20 px-1 text-warning',
      del: 'text-faint line-through decoration-faint',
      image: 'my-4 text-text',
      link: 'text-primary underline decoration-primary/50 underline-offset-4',
    },
    table: {
      base: 'w-full border-separate border-spacing-0 overflow-hidden rounded-card border border-line bg-surface text-text',
      head: 'bg-raised',
      headerCell:
        'whitespace-nowrap border-b border-line px-4 py-3 text-left font-sans text-xs font-semibold uppercase tracking-wide text-muted',
      row: 'bg-surface transition-colors',
      alternateRow: 'bg-canvas/40',
      rowHover: 'bg-raised',
      cell: 'border-b border-line px-4 py-3 text-left align-middle font-sans text-sm text-text',
      lastCell: 'border-b-0',
    },
    page: {
      root: 'mx-auto grid w-full max-w-7xl gap-8 px-6 py-8 pb-20',
      main: 'mx-auto min-w-0 w-full max-w-7xl px-6',
      header: 'grid justify-items-start gap-3',
      hero: 'grid justify-items-start gap-5 py-16',
      section: 'flex flex-col gap-4',
      cta: 'grid justify-items-start gap-3 rounded-card border border-line bg-surface p-8',
      feature: 'grid gap-3 rounded-card border border-line bg-surface p-5',
      aside: 'rounded-card border border-line bg-surface p-4',
      body: 'max-w-[72ch] font-sans leading-relaxed text-muted',
      columns: 'grid grid-cols-1 gap-4 sm:grid-cols-2',
      list: 'grid gap-2.5 pl-6 font-sans leading-relaxed text-muted',
      logos: 'flex flex-wrap items-center justify-around gap-4 text-muted',
      links: 'flex flex-col gap-4',
    },
    navigation: {
      item: 'inline-flex items-center gap-2 rounded-control border border-transparent px-3 py-2 text-sm text-muted transition hover:bg-raised hover:text-text',
      active: 'border-primary/30 bg-primary-soft text-primary-hover',
      menu: 'flex items-center gap-1 rounded-card border border-line bg-surface p-1',
      panel: 'absolute z-40 min-w-48 rounded-card border border-line bg-surface p-1 shadow-overlay',
      menuItem:
        'flex w-full items-center rounded-control px-3 py-2 text-left text-sm text-text transition hover:bg-raised',
    },
    overlay: {
      panel:
        'max-h-[85vh] w-full max-w-xl overflow-auto rounded-large border border-line bg-surface p-6 text-text shadow-overlay',
      dialog: 'm-auto',
      popover: 'absolute left-0 top-[calc(100%+0.5rem)] z-40',
      backdrop: 'fixed inset-0 z-50 grid place-items-center bg-black/65 p-6',
      drawer:
        'fixed inset-y-0 z-50 w-[min(90vw,24rem)] overflow-auto border border-line bg-surface p-6 text-text shadow-overlay',
    },
    accordion: {
      base: 'overflow-hidden rounded-card border border-line bg-surface',
      item: 'border-b border-line p-4 last:border-b-0',
      trigger: 'cursor-pointer font-sans text-sm font-medium text-text',
      content: 'pt-3 font-sans text-sm leading-relaxed text-muted',
    },
    carousel: {
      base: 'grid min-w-0 gap-3',
      slide: 'min-h-32 rounded-card border border-line bg-surface p-6',
      controls: 'flex justify-center gap-1.5',
      control: 'min-w-8 justify-center',
      active: 'bg-raised text-text',
    },
    empty: {
      base: 'grid justify-items-center gap-3 rounded-card border border-line bg-surface p-10 text-center',
      title: 'font-sans text-xl font-semibold text-text',
      description: 'm-0 max-w-lg font-sans leading-relaxed text-muted',
    },
    tooltip: {
      base: 'relative inline-flex cursor-help underline decoration-dotted underline-offset-4 decoration-faint',
      content:
        'absolute bottom-[calc(100%+0.5rem)] left-1/2 z-[60] w-max max-w-[min(18rem,80vw)] -translate-x-1/2 rounded-small bg-text px-2.5 py-1.5 font-sans text-xs leading-snug text-canvas shadow-overlay',
    },
    tabs: {
      base: 'flex items-center gap-1',
      variants: {
        pill: {
          list: 'rounded-card border border-line bg-surface p-1',
          active: 'bg-raised text-text shadow-sm',
        },
        link: {
          list: 'border-b border-line',
          active: 'rounded-none border-b-2 border-primary text-primary',
        },
        underline: {
          list: 'border-b border-line',
          active: 'rounded-none border-b-2 border-primary text-text',
        },
      },
      panel: 'py-4 text-text',
      disabled: 'cursor-not-allowed opacity-50',
    },
    breadcrumb: {
      base: 'flex flex-wrap items-center gap-1.5',
      item: 'text-[0.8125rem] text-muted no-underline',
      current: 'font-semibold text-text',
      separator: 'px-0.5 text-faint',
    },
    pagination: {
      base: 'flex flex-wrap items-center gap-1.5',
      item: 'min-w-9 justify-center',
      ellipsis: 'px-1 text-faint',
    },
    rating: {
      base: 'flex items-center gap-1',
      active: 'text-warning',
      inactive: 'text-faint',
      sizes: {
        sm: 'text-base',
        md: 'text-xl',
        lg: 'text-2xl',
      },
    },
    toast: {
      base: 'fixed bottom-5 right-5 z-[100] w-[min(22rem,calc(100vw-2.5rem))] rounded-card border border-line bg-surface p-4 text-text shadow-overlay',
    },
    stepper: {
      base: 'flex flex-wrap gap-4 p-0',
      item: 'flex items-center gap-2.5 text-muted',
      current: 'font-semibold text-text',
      indicator:
        'grid size-7 place-items-center rounded-full bg-raised text-xs font-semibold text-muted',
      active: 'bg-primary text-black',
    },
    timeline: {
      base: 'm-0 list-none p-0',
      item: 'grid gap-1 border-l border-line pb-5 pl-4',
      time: 'text-xs text-faint',
    },
    user: {
      base: 'flex items-center gap-3',
      identity: 'grid gap-1',
    },
    avatarGroup: 'flex items-center -space-x-2',
    pricingPlan: 'grid gap-4 rounded-card border border-line bg-surface p-6 text-text',
    errorPage: 'mx-auto grid w-full max-w-7xl justify-items-start gap-4 px-6 py-20',
    blogPost: 'grid w-full max-w-[70ch] gap-4',
    chatMessage: {
      base: 'grid max-w-[min(90%,42rem)] gap-2 rounded-card border border-line bg-surface p-4 text-text',
      user: 'justify-self-end',
      assistant: 'justify-self-start',
    },
    chatAttachment:
      'flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-2',
    changelogVersion: 'grid gap-3 border-b border-line py-5',
    collapsible: 'rounded-card border border-line bg-surface p-4',
    chip: {
      base: 'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium',
      remove: 'cursor-pointer border-0 bg-transparent p-0.5 text-current',
    },
    banner: {
      base: 'flex items-center gap-3 border-b px-4 py-3 font-sans text-sm',
      colors: {
        info: 'border-info/30 bg-info/10 text-info',
        success: 'border-success/30 bg-success/10 text-success',
        warning: 'border-warning/30 bg-warning/10 text-warning',
        error: 'border-error/30 bg-error/10 text-error',
        primary: 'border-primary/30 bg-primary-soft text-primary-hover',
      },
    },
    chatTool: 'grid gap-2 rounded-card border border-line bg-surface p-4 shadow-card',
    calendar: {
      base: 'grid w-full max-w-[22rem] gap-4 rounded-card border border-line bg-surface p-4',
      grid: 'grid grid-cols-7 gap-1',
      day: 'grid aspect-square place-items-center rounded-control text-sm text-text hover:bg-raised',
      selected: 'bg-primary-soft text-primary-hover ring-1 ring-primary/40',
    },
    marquee: {
      base: 'flex overflow-hidden whitespace-nowrap text-muted',
      item: 'shrink-0 px-4 py-2',
    },
    chart: {
      base: 'flex items-stretch gap-3 rounded-card border border-line bg-surface p-4',
      bar: 'w-full self-end rounded-t-small bg-primary',
      heights: [
        'h-[10%]',
        'h-[20%]',
        'h-[30%]',
        'h-[40%]',
        'h-[50%]',
        'h-[60%]',
        'h-[70%]',
        'h-[80%]',
        'h-[90%]',
        'h-full',
      ],
      label: 'text-xs text-muted',
      column: 'grid h-48 min-w-8 grid-rows-[1fr_auto] items-end gap-2 text-center',
    },
    dashboard: {
      group: 'grid min-h-screen grid-cols-[auto_minmax(0,1fr)] bg-canvas',
      navbar: 'flex items-center justify-between gap-4 border-b border-line px-4 py-3',
      toolbar: 'flex flex-wrap items-center justify-between gap-3',
      panel: 'min-w-0 rounded-card border border-line bg-surface',
      sidebar: 'min-w-0 border-r border-line bg-surface',
      resizeHandle: 'w-1 cursor-col-resize bg-line hover:bg-primary',
    },
    themeMode: {
      dark: 'dark bg-canvas text-text',
      light: 'light bg-white text-zinc-900',
    },
    tree: 'm-0 grid list-none gap-1 p-0',
    commandPalette:
      'grid w-full max-w-xl gap-2 rounded-large border border-line bg-surface p-6 text-text shadow-overlay',
    scrollArea: 'overflow-auto overscroll-contain rounded-card',
    inputTags:
      'flex flex-wrap items-center gap-2 rounded-control border border-line bg-surface p-2',
    splitter: {
      horizontal: 'grid grid-cols-2 gap-4 text-muted',
      vertical: 'grid grid-rows-2 gap-4 text-muted',
    },
    skeleton: 'animate-pulse rounded-small bg-raised',
    toggle: {
      base: 'inline-flex items-center justify-center rounded-control border border-line px-3 py-2 text-sm font-medium transition-colors',
      active: 'bg-primary-soft text-primary-hover',
      inactive: 'bg-transparent text-muted',
    },
    button: {
      base: 'inline-flex items-center justify-center gap-2 rounded-control border border-transparent font-sans font-semibold leading-none cursor-pointer no-underline whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
      sizes: {
        xs: 'min-h-6 gap-1 px-2 text-[0.6875rem]',
        sm: 'min-h-8 gap-1.5 px-3 text-xs',
        md: 'min-h-10 gap-2 px-4 text-sm',
        lg: 'min-h-11 gap-2 px-4 text-[0.9375rem]',
        xl: 'min-h-12 gap-2 px-5 text-base',
      },
      colors: {
        primary: {
          solid: 'border-primary bg-primary text-black hover:brightness-110',
          outline: 'border-primary/50 bg-transparent text-primary hover:bg-primary/10',
          soft: 'border-transparent bg-primary-soft text-primary-hover hover:brightness-110',
          subtle: 'border-primary/25 bg-primary-soft text-primary-hover hover:bg-primary/20',
          ghost: 'border-transparent bg-transparent text-primary-hover hover:bg-primary/10',
          link: 'border-transparent bg-transparent px-0 text-primary-hover underline underline-offset-4',
        },
        secondary: {
          solid: 'border-secondary bg-secondary text-black hover:brightness-110',
          outline: 'border-secondary/50 bg-transparent text-secondary hover:bg-secondary/10',
          soft: 'border-transparent bg-secondary/15 text-secondary hover:bg-secondary/25',
          subtle: 'border-secondary/25 bg-secondary/10 text-secondary hover:bg-secondary/20',
          ghost: 'border-transparent bg-transparent text-secondary hover:bg-secondary/10',
          link: 'border-transparent bg-transparent px-0 text-secondary underline underline-offset-4',
        },
        success: {
          solid: 'border-success bg-success text-black hover:brightness-110',
          outline: 'border-success/50 bg-transparent text-success hover:bg-success/10',
          soft: 'border-transparent bg-success/15 text-success hover:bg-success/25',
          subtle: 'border-success/25 bg-success/10 text-success hover:bg-success/20',
          ghost: 'border-transparent bg-transparent text-success hover:bg-success/10',
          link: 'border-transparent bg-transparent px-0 text-success underline underline-offset-4',
        },
        info: {
          solid: 'border-info bg-info text-black hover:brightness-110',
          outline: 'border-info/50 bg-transparent text-info hover:bg-info/10',
          soft: 'border-transparent bg-info/15 text-info hover:bg-info/25',
          subtle: 'border-info/25 bg-info/10 text-info hover:bg-info/20',
          ghost: 'border-transparent bg-transparent text-info hover:bg-info/10',
          link: 'border-transparent bg-transparent px-0 text-info underline underline-offset-4',
        },
        warning: {
          solid: 'border-warning bg-warning text-black hover:brightness-110',
          outline: 'border-warning/50 bg-transparent text-warning hover:bg-warning/10',
          soft: 'border-transparent bg-warning/15 text-warning hover:bg-warning/25',
          subtle: 'border-warning/25 bg-warning/10 text-warning hover:bg-warning/20',
          ghost: 'border-transparent bg-transparent text-warning hover:bg-warning/10',
          link: 'border-transparent bg-transparent px-0 text-warning underline underline-offset-4',
        },
        error: {
          solid: 'border-error bg-error text-black hover:brightness-110',
          outline: 'border-error/50 bg-transparent text-error hover:bg-error/10',
          soft: 'border-transparent bg-error/15 text-error hover:bg-error/25',
          subtle: 'border-error/25 bg-error/10 text-error hover:bg-error/20',
          ghost: 'border-transparent bg-transparent text-error hover:bg-error/10',
          link: 'border-transparent bg-transparent px-0 text-error underline underline-offset-4',
        },
        neutral: {
          solid: 'border-text bg-text text-canvas hover:brightness-110',
          outline: 'border-line bg-transparent text-text hover:bg-raised',
          soft: 'border-transparent bg-raised text-text hover:bg-subtle',
          subtle: 'border-line bg-raised text-text hover:bg-subtle',
          ghost: 'border-transparent bg-transparent text-muted hover:bg-raised hover:text-text',
          link: 'border-transparent bg-transparent px-0 text-text underline underline-offset-4',
        },
      },
      disabled: 'cursor-not-allowed opacity-50',
      active: 'ring-2 ring-primary/40',
      focused: 'ring-2 ring-primary/50',
    },
    field: {
      base: 'box-border w-full rounded-control border border-line bg-canvas px-3 py-2 font-sans text-sm text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 placeholder:text-muted',
      variants: {
        outline: 'border-line bg-canvas',
        subtle: 'border-transparent bg-raised',
        none: 'border-transparent bg-transparent',
      },
      sizes: {
        xs: 'min-h-7 px-2 py-1 text-xs',
        sm: 'min-h-[2.125rem] px-2.5 py-1.5 text-[0.8125rem]',
        md: 'min-h-10 px-3 py-2 text-sm',
        lg: 'min-h-11 px-3.5 py-2.5 text-[0.9375rem]',
        xl: 'min-h-12 px-4 py-3 text-base',
      },
      colors: {
        primary: 'focus:border-primary focus:ring-primary/15',
        secondary: 'focus:border-secondary focus:ring-secondary/15',
        success: 'focus:border-success focus:ring-success/15',
        info: 'focus:border-info focus:ring-info/15',
        warning: 'focus:border-warning focus:ring-warning/15',
        error: 'focus:border-error focus:ring-error/15',
        neutral: 'focus:border-text focus:ring-text/15',
      },
      invalid: 'border-error text-error focus:border-error focus:ring-error/15',
      disabled: 'cursor-not-allowed bg-raised opacity-60',
    },
    surface: {
      base: 'rounded-card border border-line bg-surface text-text',
      card: 'p-6 shadow-card',
      inset: 'border-line bg-raised',
    },
    badge: {
      base: 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-xs font-medium',
      sizes: {
        xs: 'px-1.5 py-0.5 text-[0.625rem]',
        sm: 'px-2 py-0.5 text-[0.6875rem]',
        md: 'px-2.5 py-1 text-xs',
        lg: 'px-3 py-1.5 text-[0.8125rem]',
      },
      dot: {
        base: 'h-1.5 w-1.5 shrink-0 rounded-full',
        primary: 'bg-primary',
        secondary: 'bg-secondary',
        success: 'bg-success',
        info: 'bg-info',
        warning: 'bg-warning',
        error: 'bg-error',
        neutral: 'bg-text',
      },
      colors: {
        primary: {
          solid: 'bg-primary text-black',
          soft: 'bg-primary-soft text-primary-hover',
          subtle: 'border border-primary/30 bg-primary-soft text-primary-hover',
          outline: 'border border-primary/50 bg-transparent text-primary-hover',
        },
        secondary: {
          solid: 'bg-secondary text-black',
          soft: 'bg-secondary/15 text-secondary',
          subtle: 'border border-secondary/30 bg-secondary/10 text-secondary',
          outline: 'border border-secondary/50 bg-transparent text-secondary',
        },
        success: {
          solid: 'bg-success text-black',
          soft: 'bg-success/15 text-success',
          subtle: 'border border-success/30 bg-success/10 text-success',
          outline: 'border border-success/50 bg-transparent text-success',
        },
        info: {
          solid: 'bg-info text-black',
          soft: 'bg-info/15 text-info',
          subtle: 'border border-info/30 bg-info/10 text-info',
          outline: 'border border-info/50 bg-transparent text-info',
        },
        warning: {
          solid: 'bg-warning text-black',
          soft: 'bg-warning/15 text-warning',
          subtle: 'border border-warning/30 bg-warning/10 text-warning',
          outline: 'border border-warning/50 bg-transparent text-warning',
        },
        error: {
          solid: 'bg-error text-black',
          soft: 'bg-error/15 text-error',
          subtle: 'border border-error/30 bg-error/10 text-error',
          outline: 'border border-error/50 bg-transparent text-error',
        },
        neutral: {
          solid: 'bg-text text-canvas',
          soft: 'bg-raised text-text',
          subtle: 'border border-line bg-raised text-text',
          outline: 'border border-line bg-transparent text-text',
        },
      },
    },
    avatar: {
      base: 'relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 font-semibold text-primary',
      image: 'h-full w-full rounded-full object-cover',
      sizes: {
        '2xs': 'size-5 text-[0.5rem]',
        xs: 'size-6 text-[0.55rem]',
        sm: 'size-8 text-xs',
        md: 'size-10 text-sm',
        lg: 'size-12 text-base',
        xl: 'size-16 text-xl',
        '2xl': 'size-20 text-2xl',
      },
      colors: {
        primary: 'bg-primary/15 text-primary',
        secondary: 'bg-secondary/15 text-secondary',
        success: 'bg-success/15 text-success',
        info: 'bg-info/15 text-info',
        warning: 'bg-warning/15 text-warning',
        error: 'bg-error/15 text-error',
        neutral: 'bg-raised text-text',
      },
      chip: 'absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-surface',
      chipColors: {
        primary: 'bg-primary',
        secondary: 'bg-secondary',
        success: 'bg-success',
        info: 'bg-info',
        warning: 'bg-warning',
        error: 'bg-error',
      },
    },
    card: {
      base: 'overflow-hidden rounded-card border border-line bg-surface text-text',
      variants: {
        outline: 'border-line bg-surface shadow-card',
        soft: 'border-transparent bg-raised',
        subtle: 'border-line bg-raised shadow-card',
      },
      header: 'grid gap-1 border-b border-line px-5 py-4',
      body: 'p-5',
      footer: 'border-t border-line px-5 py-4',
    },
    text: {
      heading: 'font-sans font-semibold tracking-tight text-text',
      body: 'font-sans leading-relaxed text-muted',
      label: 'font-sans text-sm font-medium text-text',
    },
    alert: {
      base: 'flex items-start gap-3 rounded-card border p-4 font-sans text-sm',
      content: 'min-w-0 flex-1',
      title: 'block font-semibold leading-snug',
      description: 'mt-1 text-[0.8125rem] leading-relaxed',
      action: 'mt-3',
      icon: 'mt-0.5 shrink-0',
      close: 'shrink-0',
      colors: {
        info: {
          soft: 'border-info/25 bg-info/10 text-info',
          subtle: 'border-info/30 bg-info/15 text-info',
          outline: 'border-info/50 bg-transparent text-info',
          solid: 'border-info bg-info text-black',
        },
        success: {
          soft: 'border-success/25 bg-success/10 text-success',
          subtle: 'border-success/30 bg-success/15 text-success',
          outline: 'border-success/50 bg-transparent text-success',
          solid: 'border-success bg-success text-black',
        },
        warning: {
          soft: 'border-warning/25 bg-warning/10 text-warning',
          subtle: 'border-warning/30 bg-warning/15 text-warning',
          outline: 'border-warning/50 bg-transparent text-warning',
          solid: 'border-warning bg-warning text-black',
        },
        error: {
          soft: 'border-error/25 bg-error/10 text-error',
          subtle: 'border-error/30 bg-error/15 text-error',
          outline: 'border-error/50 bg-transparent text-error',
          solid: 'border-error bg-error text-black',
        },
        primary: {
          soft: 'border-primary/25 bg-primary-soft text-primary-hover',
          subtle: 'border-primary/30 bg-primary-soft text-primary-hover',
          outline: 'border-primary/50 bg-transparent text-primary-hover',
          solid: 'border-primary bg-primary text-black',
        },
      },
    },
    checkbox: {
      base: 'size-4 cursor-pointer accent-primary',
      sizes: {
        xs: 'size-3',
        sm: 'size-3.5',
        md: 'size-4',
        lg: 'size-[1.125rem]',
        xl: 'size-5',
      },
      colors: {
        primary: 'accent-primary',
        secondary: 'accent-secondary',
        success: 'accent-success',
        info: 'accent-info',
        warning: 'accent-warning',
        error: 'accent-error',
        neutral: 'accent-text',
      },
      disabled: 'cursor-not-allowed opacity-50',
    },
    radio: {
      base: 'size-4 accent-primary',
      sizes: {
        xs: 'size-3',
        sm: 'size-3.5',
        md: 'size-4',
        lg: 'size-[1.125rem]',
        xl: 'size-5',
      },
    },
    switch: {
      base: 'inline-flex items-center gap-2.5 font-sans text-sm text-text',
      control: 'relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors',
      sizes: {
        sm: {
          base: 'h-[1.125rem] w-8',
          thumb: 'size-3.5',
          on: 'translate-x-3.5',
        },
        md: {
          base: 'h-[1.375rem] w-10',
          thumb: 'size-[1.075rem]',
          on: 'translate-x-[1.125rem]',
        },
        lg: {
          base: 'h-[1.625rem] w-12',
          thumb: 'size-5',
          on: 'translate-x-[1.375rem]',
        },
      },
      input: 'absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0',
      thumb: 'block rounded-full bg-white shadow transition-transform',
      on: {
        primary: 'bg-primary',
        secondary: 'bg-secondary',
        success: 'bg-success',
        info: 'bg-info',
        warning: 'bg-warning',
        error: 'bg-error',
        neutral: 'bg-text',
      },
      off: 'bg-subtle',
      disabled: 'cursor-not-allowed opacity-50',
      description: 'text-xs leading-snug text-muted',
    },
    progress: {
      base: 'h-2 w-full overflow-hidden rounded-full border-0 bg-raised accent-primary',
      sizes: {
        sm: 'h-1',
        md: 'h-2',
        lg: 'h-3',
      },
      colors: {
        primary: 'accent-primary',
        secondary: 'accent-secondary',
        success: 'accent-success',
        info: 'accent-info',
        warning: 'accent-warning',
        error: 'accent-error',
        neutral: 'accent-text',
      },
    },
    slider: {
      base: 'my-0 h-5 w-full cursor-pointer accent-primary',
      sizes: {
        xs: 'h-3',
        sm: 'h-4',
        md: 'h-5',
        lg: 'h-6',
        xl: 'h-7',
      },
      colors: {
        primary: 'accent-primary',
        secondary: 'accent-secondary',
        success: 'accent-success',
        info: 'accent-info',
        warning: 'accent-warning',
        error: 'accent-error',
        neutral: 'accent-text',
      },
      disabled: 'cursor-not-allowed opacity-50',
    },
    colorPicker: {
      base: 'h-12 w-12 cursor-pointer rounded-control border border-line bg-surface p-1',
      sizes: {
        sm: 'size-10',
        md: 'size-12',
        lg: 'size-14',
      },
      disabled: 'cursor-not-allowed opacity-50',
    },
    fileUpload:
      'h-auto p-1.5 file:mr-3 file:rounded-control file:border-0 file:bg-raised file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-text hover:file:bg-subtle',
  },
  button: {
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: designTokens.space.small,
      border: '1px solid transparent',
      borderRadius: radius.control,
      fontFamily: font.sans,
      fontWeight: '600',
      lineHeight: '1',
      cursor: 'pointer',
      textDecoration: 'none',
      whiteSpace: 'nowrap',
      transition:
        'background-color 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease',
    },
    sizes: {
      xs: {
        minHeight: '1.5rem',
        padding: '0.25rem 0.5rem',
        fontSize: '0.6875rem',
        gap: '0.3rem',
      },
      sm: {
        minHeight: '2rem',
        padding: '0.4rem 0.7rem',
        fontSize: '0.75rem',
        gap: '0.4rem',
      },
      md: {
        minHeight: '2.5rem',
        padding: '0.55rem 0.9rem',
        fontSize: '0.875rem',
      },
      lg: {
        minHeight: '2.75rem',
        padding: '0.65rem 1rem',
        fontSize: '0.9375rem',
      },
      xl: {
        minHeight: '3rem',
        padding: '0.75rem 1.15rem',
        fontSize: '1rem',
      },
    },
    colors: {
      primary: {
        solid: {
          backgroundColor: color.primary,
          borderColor: color.primary,
          color: color.black,
        },
        outline: {
          backgroundColor: 'transparent',
          borderColor: `${color.primary}70`,
          color: color.primaryHover,
        },
        soft: {
          backgroundColor: color.primarySoft,
          borderColor: 'transparent',
          color: color.primaryHover,
        },
        subtle: {
          backgroundColor: color.primarySoft,
          borderColor: `${color.primary}35`,
          color: color.primaryHover,
        },
        ghost: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.primaryHover,
        },
        link: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.primaryHover,
          paddingInline: '0',
          textDecoration: 'underline',
          textUnderlineOffset: '0.2em',
        },
      },
      secondary: {
        solid: {
          backgroundColor: color.secondary,
          borderColor: color.secondary,
          color: color.black,
        },
        outline: {
          backgroundColor: 'transparent',
          borderColor: `${color.secondary}70`,
          color: color.secondary,
        },
        soft: {
          backgroundColor: '#29213d',
          borderColor: 'transparent',
          color: '#c4b5fd',
        },
        subtle: {
          backgroundColor: '#29213d',
          borderColor: `${color.secondary}35`,
          color: '#c4b5fd',
        },
        ghost: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.secondary,
        },
        link: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.secondary,
          paddingInline: '0',
          textDecoration: 'underline',
          textUnderlineOffset: '0.2em',
        },
      },
      success: {
        solid: {
          backgroundColor: color.success,
          borderColor: color.success,
          color: color.black,
        },
        outline: {
          backgroundColor: 'transparent',
          borderColor: `${color.success}70`,
          color: color.success,
        },
        soft: {
          backgroundColor: '#12352b',
          borderColor: 'transparent',
          color: color.success,
        },
        subtle: {
          backgroundColor: '#12352b',
          borderColor: `${color.success}35`,
          color: color.success,
        },
        ghost: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.success,
        },
        link: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.success,
          paddingInline: '0',
          textDecoration: 'underline',
          textUnderlineOffset: '0.2em',
        },
      },
      info: {
        solid: {
          backgroundColor: color.info,
          borderColor: color.info,
          color: color.black,
        },
        outline: {
          backgroundColor: 'transparent',
          borderColor: `${color.info}70`,
          color: color.info,
        },
        soft: {
          backgroundColor: '#112c3a',
          borderColor: 'transparent',
          color: color.info,
        },
        subtle: {
          backgroundColor: '#112c3a',
          borderColor: `${color.info}35`,
          color: color.info,
        },
        ghost: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.info,
        },
        link: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.info,
          paddingInline: '0',
          textDecoration: 'underline',
          textUnderlineOffset: '0.2em',
        },
      },
      warning: {
        solid: {
          backgroundColor: color.warning,
          borderColor: color.warning,
          color: color.black,
        },
        outline: {
          backgroundColor: 'transparent',
          borderColor: `${color.warning}70`,
          color: color.warning,
        },
        soft: {
          backgroundColor: '#3a2b11',
          borderColor: 'transparent',
          color: color.warning,
        },
        subtle: {
          backgroundColor: '#3a2b11',
          borderColor: `${color.warning}35`,
          color: color.warning,
        },
        ghost: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.warning,
        },
        link: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.warning,
          paddingInline: '0',
          textDecoration: 'underline',
          textUnderlineOffset: '0.2em',
        },
      },
      error: {
        solid: {
          backgroundColor: color.error,
          borderColor: color.error,
          color: color.black,
        },
        outline: {
          backgroundColor: 'transparent',
          borderColor: `${color.error}70`,
          color: color.error,
        },
        soft: {
          backgroundColor: '#3a2026',
          borderColor: 'transparent',
          color: color.error,
        },
        subtle: {
          backgroundColor: '#3a2026',
          borderColor: `${color.error}35`,
          color: color.error,
        },
        ghost: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.error,
        },
        link: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.error,
          paddingInline: '0',
          textDecoration: 'underline',
          textUnderlineOffset: '0.2em',
        },
      },
      neutral: {
        solid: {
          backgroundColor: color.text,
          borderColor: color.text,
          color: color.black,
        },
        outline: {
          backgroundColor: 'transparent',
          borderColor: color.line,
          color: color.text,
        },
        soft: {
          backgroundColor: color.raised,
          borderColor: 'transparent',
          color: color.text,
        },
        subtle: {
          backgroundColor: color.raised,
          borderColor: color.line,
          color: color.text,
        },
        ghost: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.muted,
        },
        link: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          color: color.text,
          paddingInline: '0',
          textDecoration: 'underline',
          textUnderlineOffset: '0.2em',
        },
      },
    },
    hover: {
      filter: 'brightness(1.12)',
    },
    disabled: {
      cursor: 'not-allowed',
      opacity: '0.5',
    },
    active: {
      boxShadow: `0 0 0 2px ${color.primary}35`,
    },
    focus: {
      boxShadow: `0 0 0 3px ${color.primary}55`,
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
      boxSizing: 'border-box',
      border: `1px solid ${color.line}`,
      borderRadius: radius.control,
      backgroundColor: color.canvas,
      color: color.text,
      font: `400 0.875rem/1.4 ${font.sans}`,
      outline: 'none',
      transition: 'border-color 140ms ease, box-shadow 140ms ease, background-color 140ms ease',
    },
    variants: {
      outline: {
        backgroundColor: color.canvas,
        borderColor: color.line,
      },
      subtle: {
        backgroundColor: color.raised,
        borderColor: 'transparent',
      },
      none: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
      },
    },
    sizes: {
      xs: {
        minHeight: '1.75rem',
        padding: '0.35rem 0.55rem',
        fontSize: '0.75rem',
      },
      sm: {
        minHeight: '2.125rem',
        padding: '0.45rem 0.65rem',
        fontSize: '0.8125rem',
      },
      md: {
        minHeight: '2.5rem',
        padding: '0.6rem 0.8rem',
        fontSize: '0.875rem',
      },
      lg: {
        minHeight: '2.75rem',
        padding: '0.7rem 0.9rem',
        fontSize: '0.9375rem',
      },
      xl: {
        minHeight: '3rem',
        padding: '0.75rem 1rem',
        fontSize: '1rem',
      },
    },
    colors: {
      primary: {
        focus: color.primary,
      },
      secondary: {
        focus: color.secondary,
      },
      success: {
        focus: color.success,
      },
      info: {
        focus: color.info,
      },
      warning: {
        focus: color.warning,
      },
      error: {
        focus: color.error,
      },
      neutral: {
        focus: color.text,
      },
    },
    focus: {
      borderColor: color.primary,
      boxShadow: `0 0 0 3px ${color.primary}25`,
    },
    invalid: {
      borderColor: color.error,
      color: color.error,
    },
    disabled: {
      cursor: 'not-allowed',
      opacity: '0.55',
      backgroundColor: color.raised,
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
    sizes: {
      xs: {
        padding: '0.15rem 0.35rem',
        fontSize: '0.625rem',
      },
      sm: {
        padding: '0.2rem 0.45rem',
        fontSize: '0.6875rem',
      },
      md: {
        padding: '0.25rem 0.55rem',
        fontSize: '0.75rem',
      },
      lg: {
        padding: '0.35rem 0.7rem',
        fontSize: '0.8125rem',
      },
    },
    dot: {
      width: '0.4rem',
      height: '0.4rem',
      borderRadius: radius.pill,
      flex: '0 0 auto',
    },
    variants: {
      primary: {
        solid: {
          backgroundColor: color.primary,
          color: color.black,
        },
        soft: {
          backgroundColor: color.primarySoft,
          color: color.primaryHover,
        },
        subtle: {
          backgroundColor: color.primarySoft,
          border: `1px solid ${color.primary}40`,
          color: color.primaryHover,
        },
        outline: {
          backgroundColor: 'transparent',
          border: `1px solid ${color.primary}70`,
          color: color.primaryHover,
        },
      },
      secondary: {
        solid: {
          backgroundColor: color.secondary,
          color: color.black,
        },
        soft: {
          backgroundColor: '#29213d',
          color: '#c4b5fd',
        },
        subtle: {
          backgroundColor: '#29213d',
          border: `1px solid ${color.secondary}40`,
          color: '#c4b5fd',
        },
        outline: {
          backgroundColor: 'transparent',
          border: `1px solid ${color.secondary}70`,
          color: color.secondary,
        },
      },
      success: {
        solid: {
          backgroundColor: color.success,
          color: color.black,
        },
        soft: {
          backgroundColor: '#12352b',
          color: color.success,
        },
        subtle: {
          backgroundColor: '#12352b',
          border: `1px solid ${color.success}40`,
          color: color.success,
        },
        outline: {
          backgroundColor: 'transparent',
          border: `1px solid ${color.success}70`,
          color: color.success,
        },
      },
      info: {
        solid: {
          backgroundColor: color.info,
          color: color.black,
        },
        soft: {
          backgroundColor: '#112c3a',
          color: color.info,
        },
        subtle: {
          backgroundColor: '#112c3a',
          border: `1px solid ${color.info}40`,
          color: color.info,
        },
        outline: {
          backgroundColor: 'transparent',
          border: `1px solid ${color.info}70`,
          color: color.info,
        },
      },
      warning: {
        solid: {
          backgroundColor: color.warning,
          color: color.black,
        },
        soft: {
          backgroundColor: '#3a2b11',
          color: color.warning,
        },
        subtle: {
          backgroundColor: '#3a2b11',
          border: `1px solid ${color.warning}40`,
          color: color.warning,
        },
        outline: {
          backgroundColor: 'transparent',
          border: `1px solid ${color.warning}70`,
          color: color.warning,
        },
      },
      error: {
        solid: {
          backgroundColor: color.error,
          color: color.black,
        },
        soft: {
          backgroundColor: '#3a2026',
          color: color.error,
        },
        subtle: {
          backgroundColor: '#3a2026',
          border: `1px solid ${color.error}40`,
          color: color.error,
        },
        outline: {
          backgroundColor: 'transparent',
          border: `1px solid ${color.error}70`,
          color: color.error,
        },
      },
      neutral: {
        solid: {
          backgroundColor: color.text,
          color: color.black,
        },
        soft: {
          backgroundColor: color.raised,
          color: color.text,
        },
        subtle: {
          backgroundColor: color.raised,
          border: `1px solid ${color.line}`,
          color: color.text,
        },
        outline: {
          backgroundColor: 'transparent',
          border: `1px solid ${color.line}`,
          color: color.muted,
        },
      },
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
    base: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '0.75rem',
      padding: '0.9rem 1rem',
      border: '1px solid transparent',
      borderRadius: radius.card,
    },
    content: {
      minWidth: '0',
      flex: '1',
    },
    title: {
      display: 'block',
      color: 'inherit',
      font: `600 0.875rem/1.4 ${font.sans}`,
    },
    description: {
      margin: '0.2rem 0 0',
      color: 'inherit',
      fontFamily: font.sans,
      fontSize: '0.8125rem',
      lineHeight: '1.55',
    },
    action: {
      marginTop: '0.75rem',
    },
    icon: {
      flex: '0 0 auto',
      marginTop: '0.05rem',
    },
    close: {
      flex: '0 0 auto',
      minWidth: '1.75rem',
      minHeight: '1.75rem',
      padding: '0.25rem',
    },
    variants: {
      info: {
        soft: {
          borderColor: `${color.info}45`,
          backgroundColor: '#112c3a',
          color: color.info,
        },
        outline: {
          borderColor: `${color.info}70`,
          backgroundColor: 'transparent',
          color: color.info,
        },
        solid: {
          borderColor: color.info,
          backgroundColor: color.info,
          color: color.black,
        },
        subtle: {
          borderColor: `${color.info}35`,
          backgroundColor: '#112c3a',
          color: color.info,
        },
      },
      success: {
        soft: {
          borderColor: `${color.success}45`,
          backgroundColor: '#12352b',
          color: color.success,
        },
        outline: {
          borderColor: `${color.success}70`,
          backgroundColor: 'transparent',
          color: color.success,
        },
        solid: {
          borderColor: color.success,
          backgroundColor: color.success,
          color: color.black,
        },
        subtle: {
          borderColor: `${color.success}35`,
          backgroundColor: '#12352b',
          color: color.success,
        },
      },
      warning: {
        soft: {
          borderColor: `${color.warning}45`,
          backgroundColor: '#3a2b11',
          color: color.warning,
        },
        outline: {
          borderColor: `${color.warning}70`,
          backgroundColor: 'transparent',
          color: color.warning,
        },
        solid: {
          borderColor: color.warning,
          backgroundColor: color.warning,
          color: color.black,
        },
        subtle: {
          borderColor: `${color.warning}35`,
          backgroundColor: '#3a2b11',
          color: color.warning,
        },
      },
      error: {
        soft: {
          borderColor: `${color.error}45`,
          backgroundColor: '#3a2026',
          color: color.error,
        },
        outline: {
          borderColor: `${color.error}70`,
          backgroundColor: 'transparent',
          color: color.error,
        },
        solid: {
          borderColor: color.error,
          backgroundColor: color.error,
          color: color.black,
        },
        subtle: {
          borderColor: `${color.error}35`,
          backgroundColor: '#3a2026',
          color: color.error,
        },
      },
      primary: {
        soft: {
          borderColor: `${color.primary}45`,
          backgroundColor: color.primarySoft,
          color: color.primaryHover,
        },
        outline: {
          borderColor: `${color.primary}70`,
          backgroundColor: 'transparent',
          color: color.primaryHover,
        },
        solid: {
          borderColor: color.primary,
          backgroundColor: color.primary,
          color: color.black,
        },
        subtle: {
          borderColor: `${color.primary}35`,
          backgroundColor: color.primarySoft,
          color: color.primaryHover,
        },
      },
    },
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
      position: 'relative',
      display: 'inline-grid',
      placeItems: 'center',
      overflow: 'hidden',
      borderRadius: radius.pill,
      backgroundColor: color.raised,
      color: color.primary,
      fontWeight: '700',
      fontSize: '0.8rem',
    },
    image: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      borderRadius: radius.pill,
    },
    colors: {
      primary: {
        backgroundColor: color.primarySoft,
        color: color.primaryHover,
      },
      secondary: {
        backgroundColor: '#29213d',
        color: '#c4b5fd',
      },
      success: {
        backgroundColor: '#12352b',
        color: color.success,
      },
      info: {
        backgroundColor: '#112c3a',
        color: color.info,
      },
      warning: {
        backgroundColor: '#3a2b11',
        color: color.warning,
      },
      error: {
        backgroundColor: '#3a2026',
        color: color.error,
      },
      neutral: {
        backgroundColor: color.raised,
        color: color.text,
      },
    },
    chip: {
      position: 'absolute',
      right: '0',
      bottom: '0',
      width: '0.55rem',
      height: '0.55rem',
      border: `2px solid ${color.surface}`,
      borderRadius: radius.pill,
    },
    chipColors: {
      primary: color.primary,
      secondary: color.secondary,
      success: color.success,
      info: color.info,
      warning: color.warning,
      error: color.error,
    },
  },
  card: {
    base: {
      ...uiSurface(),
      overflow: 'hidden',
    },
    variants: {
      outline: {
        backgroundColor: color.surface,
        borderColor: color.line,
        boxShadow: 'none',
      },
      soft: {
        backgroundColor: color.raised,
        borderColor: 'transparent',
        boxShadow: 'none',
      },
      subtle: {
        backgroundColor: color.surface,
        borderColor: color.line,
        boxShadow: designTokens.shadow.card,
      },
    },
    header: {
      display: 'grid',
      gap: '0.4rem',
      padding: '1rem 1.25rem',
      borderBottom: `1px solid ${color.line}`,
    },
    body: {
      padding: '1.25rem',
    },
    footer: {
      padding: '1rem 1.25rem',
      borderTop: `1px solid ${color.line}`,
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
  progress: {
    base: {
      width: '100%',
      height: '0.5rem',
      overflow: 'hidden',
      border: '0',
      borderRadius: radius.pill,
      backgroundColor: color.raised,
      accentColor: color.primary,
    },
    colors: {
      primary: color.primary,
      secondary: color.secondary,
      success: color.success,
      info: color.info,
      warning: color.warning,
      error: color.error,
      neutral: color.text,
    },
    sizes: {
      sm: {
        height: '0.25rem',
      },
      md: {
        height: '0.5rem',
      },
      lg: {
        height: '0.75rem',
      },
    },
  },
  checkbox: {
    base: {
      width: '1rem',
      height: '1rem',
      accentColor: color.primary,
      cursor: 'pointer',
    },
    colors: {
      primary: color.primary,
      secondary: color.secondary,
      success: color.success,
      info: color.info,
      warning: color.warning,
      error: color.error,
      neutral: color.text,
    },
    sizes: {
      xs: {
        width: '0.75rem',
        height: '0.75rem',
      },
      sm: {
        width: '0.875rem',
        height: '0.875rem',
      },
      md: {
        width: '1rem',
        height: '1rem',
      },
      lg: {
        width: '1.125rem',
        height: '1.125rem',
      },
      xl: {
        width: '1.25rem',
        height: '1.25rem',
      },
    },
  },
  radio: {
    base: {
      width: '1rem',
      height: '1rem',
      accentColor: color.primary,
    },
    sizes: {
      xs: {
        width: '0.75rem',
        height: '0.75rem',
      },
      sm: {
        width: '0.875rem',
        height: '0.875rem',
      },
      md: {
        width: '1rem',
        height: '1rem',
      },
      lg: {
        width: '1.125rem',
        height: '1.125rem',
      },
      xl: {
        width: '1.25rem',
        height: '1.25rem',
      },
    },
  },
  switch: {
    base: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.65rem',
      cursor: 'pointer',
    },
    control: {
      position: 'relative',
      display: 'inline-flex',
      alignItems: 'center',
      flex: '0 0 auto',
      borderRadius: radius.pill,
      transition: 'background-color 160ms ease, box-shadow 160ms ease',
    },
    input: {
      position: 'absolute',
      inset: '0',
      zIndex: '1',
      width: '100%',
      height: '100%',
      margin: '0',
      opacity: '0',
      cursor: 'pointer',
    },
    thumb: {
      display: 'block',
      borderRadius: radius.pill,
      backgroundColor: color.white,
      boxShadow: '0 1px 3px rgb(0 0 0 / 0.3)',
      transition: 'transform 160ms ease',
    },
    sizes: {
      sm: {
        width: '2rem',
        height: '1.125rem',
        padding: '0.125rem',
        thumb: '0.875rem',
      },
      md: {
        width: '2.5rem',
        height: '1.375rem',
        padding: '0.15rem',
        thumb: '1.075rem',
      },
      lg: {
        width: '3rem',
        height: '1.625rem',
        padding: '0.175rem',
        thumb: '1.275rem',
      },
    },
    on: {
      backgroundColor: color.primary,
    },
    off: {
      backgroundColor: color.subtle,
    },
    disabled: {
      cursor: 'not-allowed',
      opacity: '0.5',
    },
    label: {
      display: 'grid',
      gap: '0.2rem',
    },
    description: {
      color: color.muted,
      fontFamily: font.sans,
      fontSize: '0.75rem',
      lineHeight: '1.4',
    },
  },
  radioGroup: {
    base: {
      display: 'grid',
      gap: '0.75rem',
      minWidth: '0',
      border: '0',
      margin: '0',
      padding: '0',
    },
    horizontal: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '0.75rem',
    },
    item: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.6rem',
      padding: '0.65rem 0.8rem',
      border: `1px solid ${color.line}`,
      borderRadius: radius.control,
      backgroundColor: color.surface,
      cursor: 'pointer',
    },
    card: {
      alignItems: 'flex-start',
      padding: '0.9rem 1rem',
    },
    copy: {
      display: 'grid',
      gap: '0.2rem',
    },
    description: {
      margin: '0',
      color: color.muted,
      fontFamily: font.sans,
      fontSize: '0.8125rem',
    },
    disabled: {
      cursor: 'not-allowed',
      opacity: '0.55',
    },
  },
  tabs: {
    base: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
    },
    item: {
      ...uiNavigationItem(),
      padding: '0.55rem 0.75rem',
    },
    variants: {
      pill: {
        list: {
          padding: '0.25rem',
          border: `1px solid ${color.line}`,
          borderRadius: radius.card,
          backgroundColor: color.surface,
        },
        active: {
          backgroundColor: color.raised,
          color: color.text,
          boxShadow: '0 1px 2px rgb(0 0 0 / 0.22)',
        },
      },
      link: {
        list: {
          borderBottom: `1px solid ${color.line}`,
        },
        active: {
          color: color.primary,
          borderColor: color.primary,
          borderBottom: `2px solid ${color.primary}`,
          borderRadius: '0',
        },
      },
      underline: {
        list: {
          borderBottom: `1px solid ${color.line}`,
        },
        active: {
          color: color.text,
          borderColor: color.primary,
          borderBottom: `2px solid ${color.primary}`,
          borderRadius: '0',
        },
      },
    },
    panel: {
      paddingBlock: '1rem',
      color: color.text,
    },
    disabled: {
      opacity: '0.45',
      cursor: 'not-allowed',
    },
  },
  pagination: {
    base: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '0.3rem',
    },
    item: {
      minWidth: '2.25rem',
      justifyContent: 'center',
    },
    ellipsis: {
      paddingInline: '0.35rem',
      color: color.faint,
    },
  },
  breadcrumb: {
    base: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '0.35rem',
    },
    item: {
      color: color.muted,
      textDecoration: 'none',
      fontSize: '0.8125rem',
    },
    current: {
      color: color.text,
      fontWeight: '600',
    },
    separator: {
      color: color.faint,
      paddingInline: '0.15rem',
    },
  },
  fieldGroup: {
    base: {
      display: 'grid',
      gap: '0.45rem',
      minWidth: '0',
    },
    hint: {
      fontSize: '0.75rem',
    },
    label: {
      color: color.text,
      fontFamily: font.sans,
      fontSize: '0.8125rem',
      fontWeight: '550',
    },
    error: {
      color: color.error,
    },
  },
  empty: {
    base: {
      ...uiSurface(),
      display: 'grid',
      justifyItems: 'center',
      gap: '0.65rem',
      textAlign: 'center',
      padding: '2.5rem',
    },
    title: {
      ...uiHeading(1.25),
    },
    description: {
      color: color.muted,
      fontFamily: font.sans,
      fontSize: '0.875rem',
      lineHeight: '1.6',
      margin: '0',
      maxWidth: '32rem',
    },
  },
  banner: {
    base: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.8rem 1rem',
      borderBottom: `1px solid ${color.line}`,
    },
  },
  accordion: {
    base: {
      ...uiSurface(),
      overflow: 'hidden',
    },
    item: {
      padding: designTokens.space.medium,
      borderBottom: `1px solid ${color.line}`,
    },
    trigger: {
      color: color.text,
      fontFamily: font.sans,
      fontSize: '0.875rem',
      fontWeight: '550',
      cursor: 'pointer',
    },
    content: {
      color: color.muted,
      fontFamily: font.sans,
      fontSize: '0.875rem',
      lineHeight: '1.6',
      paddingTop: designTokens.space.small,
    },
  },
  carousel: {
    base: {
      display: 'grid',
      gap: '0.75rem',
      minWidth: '0',
    },
    slide: {
      ...uiSurface(),
      padding: '1.5rem',
      minHeight: '8rem',
    },
    controls: {
      display: 'flex',
      justifyContent: 'center',
      gap: '0.35rem',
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
  table: {
    base: {
      width: '100%',
      borderCollapse: 'separate',
      borderSpacing: '0',
      overflow: 'hidden',
      border: `1px solid ${color.line}`,
      borderRadius: radius.card,
      backgroundColor: color.surface,
      color: color.text,
    },
    head: {
      backgroundColor: color.raised,
    },
    headerCell: {
      padding: '0.8rem 1rem',
      textAlign: 'left',
      borderBottom: `1px solid ${color.line}`,
      color: color.muted,
      font: `600 0.6875rem/1.35 ${font.sans}`,
      letterSpacing: '0.055em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    },
    row: {
      backgroundColor: color.surface,
      transition: 'background-color 140ms ease',
    },
    alternateRow: {
      backgroundColor: '#1a1c1f',
    },
    cell: {
      padding: '0.85rem 1rem',
      textAlign: 'left',
      borderBottom: `1px solid ${color.line}`,
      color: color.text,
      font: `400 0.875rem/1.5 ${font.sans}`,
      verticalAlign: 'middle',
    },
    lastCell: {
      borderBottom: '0',
    },
    rowHover: {
      backgroundColor: color.raised,
    },
  },
  slider: {
    base: {
      width: '100%',
      accentColor: color.primary,
      cursor: 'pointer',
      margin: '0',
    },
    colors: {
      primary: color.primary,
      secondary: color.secondary,
      success: color.success,
      info: color.info,
      warning: color.warning,
      error: color.error,
      neutral: color.text,
    },
    sizes: {
      xs: {
        height: '0.75rem',
      },
      sm: {
        height: '1rem',
      },
      md: {
        height: '1.25rem',
      },
      lg: {
        height: '1.5rem',
      },
      xl: {
        height: '1.75rem',
      },
    },
    disabled: {
      cursor: 'not-allowed',
      opacity: '0.5',
    },
  },
  rating: {
    base: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.2rem',
    },
    active: color.warning,
    inactive: color.faint,
    sizes: {
      sm: '1rem',
      md: '1.35rem',
      lg: '1.75rem',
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
    content: {
      position: 'absolute',
      zIndex: '60',
      left: '50%',
      bottom: 'calc(100% + 0.5rem)',
      transform: 'translateX(-50%)',
      width: 'max-content',
      maxWidth: 'min(18rem, 80vw)',
      padding: '0.4rem 0.6rem',
      borderRadius: radius.small,
      backgroundColor: color.text,
      color: color.canvas,
      fontFamily: font.sans,
      fontSize: '0.75rem',
      lineHeight: '1.4',
      boxShadow: designTokens.shadow.overlay,
    },
  },
  popover: {
    base: {
      position: 'relative',
      width: 'fit-content',
    },
    trigger: {
      listStyle: 'none',
      cursor: 'pointer',
    },
    content: {
      ...uiOverlayPanel(),
      position: 'absolute',
      top: 'calc(100% + 0.5rem)',
      left: '0',
      zIndex: '40',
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
    item: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.6rem',
      color: color.muted,
    },
    current: {
      color: color.text,
      fontWeight: '600',
    },
    pending: {
      backgroundColor: color.raised,
      color: color.muted,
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
    menuPanel: {
      position: 'absolute',
      zIndex: '40',
      minWidth: '12rem',
      padding: '0.4rem',
      border: `1px solid ${color.line}`,
      borderRadius: radius.card,
      backgroundColor: color.surface,
      boxShadow: designTokens.shadow.overlay,
    },
    menuItem: {
      display: 'flex',
      width: '100%',
      alignItems: 'center',
      padding: '0.55rem 0.7rem',
      border: '0',
      borderRadius: radius.control,
      backgroundColor: 'transparent',
      color: color.text,
      textAlign: 'left',
      cursor: 'pointer',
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
  document.body.classList.add('m-0', 'min-h-screen', 'bg-canvas', 'font-sans', 'text-text')
}
