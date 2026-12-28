import { reactive } from '../dist/index.js'

export const breedCatalog = {
  result: reactive(null),
  failed: reactive(false),
}
let loadingCatalog = false

export async function fetchBreedsPage(page, { limit, signal } = {}) {
  const url = new URL('https://catfact.ninja/breeds')
  url.searchParams.set('page', String(page))
  if (limit) url.searchParams.set('limit', String(limit))

  const response = await fetch(url, {
    signal,
  })
  if (!response.ok) throw new Error(`Cat Facts API returned ${response.status}`)
  return response.json()
}

export async function loadBreedCatalog() {
  if (breedCatalog.result.value || loadingCatalog) return

  loadingCatalog = true
  breedCatalog.failed.value = false
  try {
    const breeds = []
    let lastPage = 1
    for (let page = 1; page <= lastPage; page++) {
      const result = await fetchBreedsPage(page, {
        limit: 100,
      })
      breeds.push(...result.data)
      lastPage = result.last_page
    }
    breedCatalog.result.value = breeds
  } catch {
    breedCatalog.failed.value = true
  } finally {
    loadingCatalog = false
  }
}
