import {
  Application,
  Box,
  Button,
  Checkbox,
  Form,
  Input,
  Label,
  Row,
  reactive,
  Select,
  Store,
  Textarea,
  watch,
} from '../dist/index.js'

const store = new Store({
  email: '',
  newsletter: false,
  profile: {
    name: '',
    bio: '',
    interests: [],
    address: {
      city: '',
      postalCode: '',
    },
  },
})

const mode = reactive('light')

watch(mode, (value) => {
  document.documentElement.classList.toggle('dark', value === 'dark')
})

const { email, newsletter, profile } = store.state
const status = reactive('')

const controlClass =
  'mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2 dark:border-slate-500 dark:bg-slate-900'
const secondaryButtonClass =
  'rounded-md border border-slate-400 px-4 py-2 font-semibold hover:bg-slate-100 dark:border-slate-500 dark:hover:bg-slate-700'

const themeButton = new Button('Dark mode')
  .class(secondaryButtonClass)
  .attr('aria-pressed', () => String(mode.value === 'dark'))
  .on('click', () => {
    mode.value = mode.value === 'light' ? 'dark' : 'light'
  })

function field(id, label, control) {
  return new Box([
    new Label(label).for(id).class('block text-sm font-medium'),
    control.id(id).class(controlClass),
  ])
}

function loadProfile() {
  store.update((state) => {
    state.email = 'camille@example.com'
    state.newsletter = true
    state.profile = {
      name: 'Camille Martin',
      bio: 'I design accessible web interfaces.',
      interests: [
        'design',
        'web',
      ],
      address: {
        city: 'Lyon',
        postalCode: '69002',
      },
    }
  })
  status.value = 'Profile loaded.'
}

const form = new Form([
  new Box('Your profile').tag('h2').class('text-lg font-semibold'),
  field('name', 'Full name', new Input('name', profile.name).autocomplete('name').required()),
  field(
    'email',
    'Email address',
    new Input('email', email, 'email').autocomplete('email').required(),
  ),
  field('bio', 'Bio', new Textarea(profile.bio).name('bio').rows(3)),
  new Box([
    new Box('Address').tag('legend').class('px-1 text-sm font-medium'),
    new Box([
      field(
        'city',
        'City',
        new Input('city', profile.address.city).autocomplete('address-level2').required(),
      ),
      field(
        'postal-code',
        'Postal code',
        new Input('postalCode', profile.address.postalCode).autocomplete('postal-code').required(),
      ),
    ]).class('grid gap-3 sm:grid-cols-2'),
  ])
    .tag('fieldset')
    .class('min-w-0 rounded-md border border-slate-300 p-3 dark:border-slate-600'),
  field(
    'interests',
    'Interests (select multiple)',
    new Select(
      'interests',
      [
        {
          value: 'design',
          label: 'Design',
        },
        {
          value: 'web',
          label: 'Web development',
        },
        {
          value: 'photo',
          label: 'Photography',
        },
      ],
      profile.interests,
      {
        multiple: true,
      },
    ).attr('size', 3),
  ),
  new Box([
    new Checkbox(newsletter).id('newsletter').name('newsletter'),
    new Label('Subscribe to the newsletter').for('newsletter'),
  ]).class('flex items-center gap-2 text-sm'),
  new Box([
    new Button('Submit')
      .type('submit')
      .class('rounded-md bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800'),
    new Button('Load a profile')
      .type('button')
      .class(secondaryButtonClass)
      .on('click', loadProfile),
  ]).class('flex flex-wrap gap-3'),
  new Box(status)
    .tag('p')
    .attr('role', 'status')
    .class('min-h-5 text-sm text-indigo-800 dark:text-indigo-300'),
])
  .class('space-y-4 rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800')
  .on('submit', (event) => {
    event.preventDefault()
    status.value = 'Form validated locally.'
  })

const preview = new Box([
  new Box('Live store state').tag('h2').class('mb-3 text-lg font-semibold'),
  new Box(new Box(() => JSON.stringify(store.state.value, null, 2)).tag('code'))
    .tag('pre')
    .class('overflow-x-auto rounded-md bg-slate-950 p-4 text-sm text-slate-100'),
])
  .tag('section')
  .class('w-1/2 rounded-xl bg-white p-5 shadow-sm dark:bg-slate-800')

new Application(
  new Box([
    new Box(themeButton).class('mb-4 flex justify-end'),
    new Row([
      form,
      preview,
    ]).class('grid items-start gap-6 lg:grid-cols-2'),
  ]),
).mount('#app')
