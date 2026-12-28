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
  Textarea,
} from '../dist/index.js'

// Valeurs primitives et objets réactifs regroupés dans l’aperçu JSON.
const email = reactive('')
const newsletter = reactive(false)
const profile = reactive({
  name: '',
  bio: '',
  interests: [],
  address: {
    city: '',
    postalCode: '',
  },
})

const status = reactive('')

const controlClass = 'mt-1 w-full rounded-md border border-slate-400 bg-white px-3 py-2'

function field(id, label, control) {
  return new Box([
    new Label(label).for(id).class('block text-sm font-medium'),
    control.id(id).class(controlClass),
  ])
}

function loadProfile() {
  email.value = 'camille@example.com'
  newsletter.value = true
  profile.value = {
    name: 'Camille Martin',
    bio: 'Je conçois des interfaces web accessibles.',
    interests: [
      'design',
      'web',
    ],
    address: {
      city: 'Lyon',
      postalCode: '69002',
    },
  }
  status.value = 'Profil chargé.'
}

const form = new Form([
  new Box('Votre profil').tag('h2').class('text-lg font-semibold'),
  field('name', 'Nom complet', new Input('name', profile.name).autocomplete('name').required()),
  field(
    'email',
    'Adresse e-mail',
    new Input('email', email, 'email').autocomplete('email').required(),
  ),
  field('bio', 'Présentation', new Textarea(profile.bio).name('bio').rows(3)),
  new Box([
    new Box('Adresse').tag('legend').class('px-1 text-sm font-medium'),
    new Box([
      field(
        'city',
        'Ville',
        new Input('city', profile.address.city).autocomplete('address-level2').required(),
      ),
      field(
        'postal-code',
        'Code postal',
        new Input('postalCode', profile.address.postalCode).autocomplete('postal-code').required(),
      ),
    ]).class('grid gap-3 sm:grid-cols-2'),
  ])
    .tag('fieldset')
    .class('min-w-0 rounded-md border border-slate-300 p-3'),
  field(
    'interests',
    'Centres d’intérêt (plusieurs choix possibles)',
    new Select(
      'interests',
      [
        {
          value: 'design',
          label: 'Design',
        },
        {
          value: 'web',
          label: 'Développement web',
        },
        {
          value: 'photo',
          label: 'Photographie',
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
    new Label('Recevoir la newsletter').for('newsletter'),
  ]).class('flex items-center gap-2 text-sm'),
  new Box([
    new Button('Valider')
      .type('submit')
      .class('rounded-md bg-indigo-700 px-4 py-2 font-semibold text-white hover:bg-indigo-800'),
    new Button('Charger un profil')
      .type('button')
      .class('rounded-md border border-slate-400 px-4 py-2 font-semibold hover:bg-slate-100')
      .on('click', loadProfile),
  ]).class('flex flex-wrap gap-3'),
  new Box(status).tag('p').attr('role', 'status').class('min-h-5 text-sm text-indigo-800'),
])
  .class('space-y-4 rounded-xl bg-white p-5 shadow-sm')
  .on('submit', (event) => {
    event.preventDefault()
    status.value = 'Formulaire validé localement.'
  })

const preview = new Box([
  new Box('État réactif en direct').tag('h2').class('mb-3 text-lg font-semibold'),
  new Box(
    new Box(() =>
      JSON.stringify(
        {
          email: email.value,
          newsletter: newsletter.value,
          profile: profile.value,
        },
        null,
        2,
      ),
    ).tag('code'),
  )
    .tag('pre')
    .class('overflow-x-auto rounded-md bg-slate-950 p-4 text-sm text-slate-100'),
])
  .tag('section')
  .class('min-w-0 rounded-xl bg-white p-5 shadow-sm')

new Application(
  new Row([
    form,
    preview,
  ]).class('grid items-start gap-6 lg:grid-cols-2'),
).mount('#app')
