import { Router } from '../dist/index.js'
import BreedDetailPage from './breed-detail.js'
import Breed from './breeds.js'
import Profile from './profile.js'

const router = new Router([
  {
    path: '/example',
    name: 'profile',
    component: new Profile(),
  },
  {
    path: '/example/breeds',
    children: [
      {
        path: '',
        name: 'breeds',
        component: new Breed(),
      },
      {
        path: ':breed',
        name: 'breed-detail',
        component: new BreedDetailPage(),
      },
    ],
  },
])

export default router
