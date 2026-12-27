import {
  Application,
  Box,
  Button,
  Checkbox,
  Datalist,
  Fieldset,
  Form,
  Input,
  Label,
  Legend,
  Output,
  Title,
  Paragraph,
  Radio,
  reactive,
  Select,
  Textarea,
} from '@jetset/jetset'

const test = reactive('ced')
const state = reactive({
  name: '',
  email: '',
  city: '',
  message: '',
  language: 'fr',
  topics: [
    'ui',
  ],
  contact: 'email',
  newsletter: false,
  result: 'Aucun envoi pour le moment.',
})
const citySuggestions = 'city-suggestions'

const languages = [
  {
    value: 'fr',
    label: 'Français',
  },
  {
    value: 'en',
    label: 'Anglais',
  },
]
const availableTopics = [
  {
    value: 'ui',
    label: 'Interface',
  },
  {
    value: 'state',
    label: 'État réactif',
  },
  {
    value: 'routing',
    label: 'Routage',
  },
]

const field = (label, control) =>
  new Label([
    label,
    control,
  ]).class('field')

const form = new Form([
  field('Nom', new Input('test', test).autocomplete('name').required()),
  field('Nom', new Input('name', state.name).autocomplete('name').required()),
  field('Courriel', new Input('email', state.email, 'email').autocomplete('email').required()),
  field('Ville', new Input('city', state.city).list(citySuggestions)),
  new Datalist(citySuggestions, [
    'Paris',
    'Lyon',
    'Marseille',
  ]),
  field('Message', new Textarea(state.message).name('message').rows(4).required()),
  field('Langue', new Select('language', languages, state.language)),
  field(
    'Sujets (choix multiples)',
    new Select('topics', availableTopics, state.topics, {
      multiple: true,
    }),
  ),
  new Fieldset([
    new Legend('Mode de contact préféré'),
    new Label([
      new Radio('contact', 'email', state.contact),
      ' Courriel',
    ]),
    new Label([
      new Radio('contact', 'phone', state.contact),
      ' Téléphone',
    ]),
  ]),
  new Label([
    new Checkbox(state.newsletter).name('newsletter').value('yes'),
    ' Recevoir la newsletter',
  ]),
  field('Pièce jointe (facultative)', new Input('attachment', undefined, 'file')),
  new Box([
    new Button('Remplir avec un exemple').on('click', () => {
      Object.assign(state.value, {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        city: 'Paris',
        message: 'Je souhaite en savoir plus sur Jetset.',
        language: 'en',
        topics: [
          'ui',
          'routing',
        ],
        contact: 'phone',
        newsletter: true,
      })
    }),
    new Button('Envoyer').type('submit'),
  ]).class('actions'),
  new Output(state.result).attr('aria-label', 'Données envoyées'),
]).on('submit', (event) => {
  event.preventDefault()
  const data = new FormData(event.currentTarget)
  const { attachment, ...values } = Object.fromEntries(data)
  state.value.result = JSON.stringify(
    {
      ...values,
      topics: data.getAll('topics'),
      attachment: attachment?.name || null,
    },
    null,
    2,
  )
})

new Application([
  new Title('Exemple de formulaire'),
  new Paragraph('Les données envoyées s’affichent ci-dessous. Aucun envoi réseau n’est effectué.'),
  new Box(() => JSON.stringify(state.value)).tag('code'),

  form,
]).mount('#app')
