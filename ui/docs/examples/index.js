import { chat } from './chat.js'
import { colorMode } from './color-mode.js'
import { content } from './content.js'
import { dashboard } from './dashboard.js'
import { data } from './data.js'
import { editor } from './editor.js'
import { elements } from './elements.js'
import { forms } from './forms.js'
import { layout } from './layout.js'
import { navigation } from './navigation.js'
import { overlay } from './overlay.js'
import { page } from './page.js'
import { typography } from './typography.js'

export const examples = {
  ...layout,
  ...elements,
  ...forms,
  ...data,
  ...navigation,
  ...overlay,
  ...page,
  ...dashboard,
  ...chat,
  ...editor,
  ...content,
  ...colorMode,
  ...typography,
}
