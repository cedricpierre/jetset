import { Store } from '../dist/index.js'

export default new Store({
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
