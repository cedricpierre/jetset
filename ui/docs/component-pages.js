import { groups } from './catalog.js'
import { examples } from './examples/index.js'
import { AlertDocsPage } from './pages/alert.js'
import { BadgeDocsPage } from './pages/badge.js'
import { ButtonDocsPage } from './pages/button.js'
import { CardDocsPage } from './pages/card.js'
import { componentPage } from './pages/component-doc.js'
import { AccordionDocsPage, AccordionItemDocsPage } from './pages/data-reference.js'
import {
  AvatarDocsPage,
  CollapsibleDocsPage,
  ProgressDocsPage,
  SkeletonDocsPage,
  ToggleDocsPage,
} from './pages/elements-reference.js'
import {
  CheckboxDocsPage,
  CheckboxGroupDocsPage,
  FormFieldDocsPage,
  PinInputDocsPage,
  RadioGroupDocsPage,
  SelectDocsPage,
  SliderDocsPage,
  TextareaDocsPage,
} from './pages/forms-reference.js'
import { InputDocsPage } from './pages/input.js'
import {
  BreadcrumbDocsPage,
  PaginationDocsPage,
  TabsDocsPage,
} from './pages/navigation-reference.js'
import { PopoverDocsPage, TooltipDocsPage } from './pages/overlay-reference.js'
import { SwitchDocsPage } from './pages/switch.js'

const detailedPages = {
  Accordion: AccordionDocsPage,
  AccordionItem: AccordionItemDocsPage,
  Alert: AlertDocsPage,
  Avatar: AvatarDocsPage,
  Badge: BadgeDocsPage,
  Breadcrumb: BreadcrumbDocsPage,
  Button: ButtonDocsPage,
  Card: CardDocsPage,
  Checkbox: CheckboxDocsPage,
  CheckboxGroup: CheckboxGroupDocsPage,
  Collapsible: CollapsibleDocsPage,
  FormField: FormFieldDocsPage,
  Input: InputDocsPage,
  Pagination: PaginationDocsPage,
  PinInput: PinInputDocsPage,
  Popover: PopoverDocsPage,
  Progress: ProgressDocsPage,
  RadioGroup: RadioGroupDocsPage,
  Select: SelectDocsPage,
  Skeleton: SkeletonDocsPage,
  Slider: SliderDocsPage,
  Switch: SwitchDocsPage,
  Tabs: TabsDocsPage,
  Textarea: TextareaDocsPage,
  Toggle: ToggleDocsPage,
  Tooltip: TooltipDocsPage,
}

export const componentDetails = Object.fromEntries(
  groups.flatMap(({ title: category, names }) =>
    names.map((name) => {
      const example = examples[name]
      if (!example) throw new Error(`Missing component example: ${name}`)
      return [
        name,
        {
          ...detailedPages[name]?.details,
          name,
          category,
          description: example.description,
          playground: example,
        },
      ]
    }),
  ),
)

export const componentPages = Object.fromEntries(
  Object.entries(componentDetails).map(([name, details]) => [name, componentPage(details)]),
)

export function componentSlug(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export function componentPath(name) {
  return `/docs/components/${componentSlug(name)}`
}
