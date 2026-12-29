import {
  Box,
  Button,
  Checkbox,
  Fieldset,
  Form,
  Heading,
  Input,
  Label,
  Legend,
  Option,
  Paragraph,
  reactive,
  Section,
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
      new Heading(() => `Your profile: ${this.#fullname.value}`, 2).class(styles.text.heading),
      field('name', 'Full name', new Input('name', profile.name).autocomplete('name').required()),
      field(
        'email',
        'Email address',
        new Input('email', email, 'email').autocomplete('email').required(),
      ),
      field('bio', 'Bio', new Textarea(profile.bio).name('bio').rows(3)),
      new Fieldset([
        new Legend('Address').class('px-1 text-sm font-medium'),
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
      ]).class(styles.form.fieldset),
      field(
        'interests',
        'Interests (select multiple)',
        new Select(
          'interests',
          [
            new Option('Design', 'design'),
            new Option('Web development', 'web'),
            new Option('Photography', 'photo'),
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
      new Paragraph(this.#status)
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

    const preview = new Section([
      new Heading('Live store state', 2).class(styles.text.heading).class('mb-3'),
      new Box(new Box(() => JSON.stringify(store.state.value, null, 2)).tag('code'))
        .tag('pre')
        .class(styles.surface.code),
    ]).class(styles.surface.card)

    return new Box([
      form,
      preview,
    ]).class('grid items-start gap-6 lg:grid-cols-2')
  }
}

export default Profile
