import { Box, Link, reactive, Widget, watch } from '../dist/index.js'
import { fetchBreedsPage } from './breeds-api.js'
import router from './router.js'
import { styles } from './styles.js'

export default class Breed extends Widget {
  #result = reactive(null)
  #loading = reactive(false)
  #failed = reactive(false)
  #stopPage
  #request

  onMount() {
    this.#stopPage = watch(
      () => (router.current.value.name === 'breeds' ? this.#currentPage() : undefined),
      (page) => {
        if (page !== undefined && this.#result.value?.current_page !== page) {
          void this.#loadBreeds(page)
        }
      },
      {
        immediate: true,
      },
    )
  }

  onUnmount() {
    this.#stopPage?.()
    this.#request?.abort()
    this.#loading.value = false
  }

  #currentPage() {
    const page = Number(new URLSearchParams(router.current.value.search).get('page'))
    return Number.isSafeInteger(page) && page > 0 ? page : 1
  }

  async #loadBreeds(page) {
    this.#request?.abort()
    const request = new AbortController()
    this.#request = request
    this.#loading.value = true
    this.#failed.value = false
    this.#result.value = null
    try {
      const result = await fetchBreedsPage(page, {
        signal: request.signal,
      })
      if (!request.signal.aborted) this.#result.value = result
    } catch {
      if (!request.signal.aborted) this.#failed.value = true
    } finally {
      if (this.#request === request) {
        this.#request = undefined
        this.#loading.value = false
      }
    }
  }

  render() {
    return new Box([
      new Box(() => {
        if (this.#loading.value) return 'Loading cat breeds…'
        if (this.#failed.value) return 'Could not load cat breeds. Please try again.'
        const page = this.#result.value
        if (!page) return null
        if (!page.data.length) return 'No cat breeds found.'
        return `Page ${page.current_page} of ${page.last_page} · ${page.total} breeds`
      })
        .tag('p')
        .attr('role', 'status')
        .class(styles.text.muted)
        .class('text-sm'),
      () =>
        new Link('Try again')
          .to('breeds', {
            search: router.current.value.search,
            replace: true,
          })
          .class(styles.button.secondary)
          .when(this.#failed)
          .on('click', (event) => {
            // Navigating to the same URL does not change the watched page.
            if (event.defaultPrevented) void this.#loadBreeds(this.#currentPage())
          }),
      new Box(() =>
        this.#result.value?.data.map(({ breed, country, origin, coat, pattern }) =>
          new Box([
            new Box(
              new Link(breed)
                .to('breed-detail', {
                  params: {
                    breed,
                  },
                  search: router.current.value.search,
                })
                .class(styles.link.text),
            )
              .tag('h2')
              .class('font-semibold'),
            new Box(
              [
                `Country: ${country || 'Unknown'}`,
                `Origin: ${origin || 'Unknown'}`,
                `Coat: ${coat || 'Unknown'}`,
                `Pattern: ${pattern || 'Unknown'}`,
              ].map((detail) => new Box(detail).tag('li')),
            )
              .tag('ul')
              .class(styles.text.muted)
              .class('mt-2 space-y-1 text-sm'),
          ])
            .tag('li')
            .class(styles.surface.card),
        ),
      )
        .tag('ul')
        .class('grid gap-4 sm:grid-cols-2 lg:grid-cols-3'),
      new Box(() => {
        const page = this.#result.value
        if (!page || this.#loading.value) return null
        return [
          new Link('Previous')
            .to('breeds', {
              search: page.current_page === 2 ? '' : `?page=${page.current_page - 1}`,
            })
            .class(styles.button.secondary)
            .when(() => Boolean(page.prev_page_url)),
          new Link('Next')
            .to('breeds', {
              search: `?page=${page.current_page + 1}`,
            })
            .class(styles.button.secondary)
            .when(() => Boolean(page.next_page_url)),
        ]
      }).class('flex flex-wrap gap-3'),
    ]).class('space-y-4')
  }
}
