const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'
const button = `inline-flex items-center justify-center rounded-md px-4 py-2 font-semibold ${focus}`

export const styles = {
  button: {
    primary: `${button} bg-indigo-700 text-white hover:bg-indigo-800`,
    secondary: `${button} border border-slate-400 hover:bg-slate-100 dark:border-slate-500 dark:hover:bg-slate-700`,
  },
  link: {
    text: `rounded-sm underline ${focus}`,
    nav: `rounded-md px-3 py-2 font-semibold hover:underline aria-[current=page]:underline ${focus}`,
  },
  surface: {
    card: 'rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800',
    code: 'overflow-x-auto rounded-md bg-slate-950 p-4 text-sm text-slate-100',
  },
  text: {
    title: 'text-3xl font-bold tracking-tight',
    heading: 'text-lg font-semibold',
    muted: 'text-slate-700 dark:text-slate-300',
    accent: 'text-indigo-700 dark:text-indigo-300',
    paragraph: 'text-slate-700 dark:text-slate-300',
  },
  form: {
    label: 'block text-sm font-medium',
    control: `mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2 dark:border-slate-500 dark:bg-slate-900 ${focus}`,
    fieldset: 'min-w-0 rounded-md border border-slate-300 p-3 dark:border-slate-600',
  },
}
