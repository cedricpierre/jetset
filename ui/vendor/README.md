# Documentation browser assets

These checked-in files are shared by Jetset UI and the homepage. They need no npm installation or build step and are not included in the published Jetset package. Do not format or lint third-party bundles.

| File | Version | Source | License |
| --- | --- | --- | --- |
| `highlight.js` | 11.11.1 | `highlight.js` npm package: core, JavaScript, XML and CSS | BSD-3-Clause, `highlight-LICENSE.txt` |
| `tailwind.js` | 4.1.18 | `@tailwindcss/browser` npm package: `dist/index.global.js` | MIT, `tailwind-LICENSE.txt` |

## Updating

Use a temporary directory outside the repository to install the desired exact package versions. Copy Tailwind's browser distribution and both license files here. For Highlight.js, create this entry in the temporary directory:

```js
import hljs from 'highlight.js/lib/core'
import css from 'highlight.js/lib/languages/css'
import javascript from 'highlight.js/lib/languages/javascript'
import xml from 'highlight.js/lib/languages/xml'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('css', css)
export const highlight = (source, language = 'javascript') =>
  hljs.highlight(source, { language }).value
```

Bundle that entry with `bun build ./highlight.js --target=browser --minify --outfile=./highlight.browser.js`, then copy the output to `ui/vendor/highlight.js`. Update the versions above, review the bundle and license changes, and run `bun run check`. Verify syntax highlighting and Tailwind styles in a browser.
