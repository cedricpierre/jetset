import {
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
  Widget,
} from '../dist/index.js'
import store from './store.js'
import { styles } from './styles.js'

function field(id, label, control) {
  return new Box([
    new Label(label).for(id).class(styles.form.label),
    control.id(id).class(styles.form.control),
  ])
}

class Profile extends Widget {
  #status = reactive('')
  #fullname = reactive(() => store.state.value.profile.name || 'Anonymous')

  #loadProfile() {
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
    this.#status.value = 'Profile loaded.'
  }

  render() {
    const { email, newsletter, profile } = store.state

    const form = new Form([
      new Box(() => `Your profile: ${this.#fullname.value}`).tag('h2').class(styles.text.heading),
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
            new Input('postalCode', profile.address.postalCode)
              .autocomplete('postal-code')
              .required(),
          ),
        ]).class('grid gap-3 sm:grid-cols-2'),
      ])
        .tag('fieldset')
        .class(styles.form.fieldset),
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
        new Button('Submit').type('submit').class(styles.button.primary),
        new Button('Load a profile')
          .type('button')
          .class(styles.button.secondary)
          .on('click', () => this.#loadProfile()),
      ]).class('flex flex-wrap gap-3'),
      new Box(this.#status)
        .tag('p')
        .attr('role', 'status')
        .class(styles.text.accent)
        .class('min-h-5 text-sm'),
    ])
      .class(styles.surface.card)
      .class('space-y-4')
      .on('submit', (event) => {
        event.preventDefault()
        this.#status.value = 'Form validated locally.'
      })

    const preview = new Box([
      new Box('Live store state').tag('h2').class(styles.text.heading).class('mb-3'),
      new Box(new Box(() => JSON.stringify(store.state.value, null, 2)).tag('code'))
        .tag('pre')
        .class(styles.surface.code),
    ])
      .tag('section')
      .class(styles.surface.card)
      .class('w-1/2')

    return new Row([
      form,
      preview,
    ]).class('grid items-start gap-6 lg:grid-cols-2')
  }
}

export default Profile
