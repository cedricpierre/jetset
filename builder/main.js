import { Application } from '../dist/index.js'
import { StudioApp } from './studio-app.js'

new Application(new StudioApp()).mount('#app')
