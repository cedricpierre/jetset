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
      base: 'relative inline-flex items-center gap-2.5 font-sans text-sm text-text',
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
})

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
