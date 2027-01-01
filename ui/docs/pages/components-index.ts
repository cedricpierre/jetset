import { Box, Input, reactive, Widget } from '../../../dist/index.js'
import { groups } from '../catalog.js'
import { componentDetails, componentPath } from '../component-pages.js'

export class ComponentsIndexPage extends Widget {
  override render() {
    const query = reactive('')
    const filtered = () => {
      const term = query.value.toLowerCase().trim()
      return groups
        .map((group) => ({
          ...group,
          names: group.names.filter((name) =>
            `${name} ${componentDetails[name].description} ${group.title}`
              .toLowerCase()
              .includes(term),
          ),
        }))
        .filter(({ names }) => names.length)
    }
    return new Box(
      [
        new Box(
          [
            new Box('Component library', 'h1'),
            new Box(
              'Explore native UI building blocks, live examples, and constructor references.',
              'p',
            ),
          ],
          'header',
        ).class('docs-page-heading'),
        new Box([
          new Input('search-components', query, 'search')
            .attr('placeholder', 'Search components…')
            .attr('aria-label', 'Search components')
            .class('docs-search-input'),
          new Box(
            () =>
              `${filtered().reduce((count, group) => count + group.names.length, 0)} components`,
            'span',
          ).class('docs-muted'),
        ]).class('docs-catalog-toolbar'),
        () =>
          filtered().length
            ? filtered().map(({ title, description, names }) =>
                new Box(
                  [
                    new Box(title, 'h2'),
                    new Box(description, 'p').class('docs-muted'),
                    new Box(
                      names.map((name) =>
                        new Box(
                          [
                            new Box([
                              new Box(name, 'strong'),
                              new Box('↗', 'span').attr('aria-hidden', 'true'),
                            ]).class('docs-catalog-card-title'),
                            new Box(componentDetails[name].description, 'p'),
                          ],
                          'a',
                        )
                          .attr('href', `#${componentPath(name)}`)
                          .class('docs-catalog-card'),
                      ),
                    ).class('docs-catalog-grid'),
                  ],
                  'section',
                ).class('docs-section'),
              )
            : new Box('No components match your search.', 'p').class('docs-muted'),
      ],
      'article',
    ).class('docs-article docs-catalog')
  }
}
