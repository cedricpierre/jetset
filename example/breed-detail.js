import { Box, Link, Widget } from '../dist/index.js'
import { breedCatalog, loadBreedCatalog } from './breeds-api.js'
import router from './router.js'
import { styles } from './styles.js'

class BreedDetail extends Widget {
  #breed

  constructor(breed) {
    super()
    this.#breed = breed
  }

  render() {
    const { breed, country, origin, coat, pattern } = this.#breed
    const details = {
      Country: country,
      Origin: origin,
      Coat: coat,
      Pattern: pattern,
    }

    return new Box([
      new Box(breed).tag('h2').class(styles.text.heading),
      new Box(
        Object.entries(details).map(
          ([label, value]) =>
            new Box([
              new Box(label).tag('dt').class('font-medium'),
              new Box(value || 'Unknown').tag('dd'),
            ]),
        ),
      )
        .tag('dl')
        .class('mt-3 space-y-2'),
    ]).class(styles.surface.card)
  }
}

export default class BreedDetailPage extends Widget {
  onMount() {
    void loadBreedCatalog()
  }

  render() {
    return new Box([
      () =>
        new Link('Back to cat breeds')
          .to('breeds', {
            search: router.current.value.search,
          })
          .class(styles.link.text),
      () => {
        if (breedCatalog.failed.value) {
          return new Box('Could not load the breed details.').tag('p').attr('role', 'status')
        }
        const catalog = breedCatalog.result.value
        if (!catalog) {
          return new Box('Loading breed details…').tag('p').attr('role', 'status')
        }

        const name = router.current.value.params.breed
        const breed = catalog.find((entry) => entry.breed === name)
        if (!breed) return new Box('Breed not found.').tag('p')

        return new BreedDetail(breed)
      },
    ]).class('space-y-4')
  }
}
