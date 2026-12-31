# Nuxt UI v4 parity audit

Reference: [Nuxt UI v4 component catalog](https://github.com/nuxt/ui/tree/v4/docs/content/docs/2.components) and its typography docs. This is a comparison of the current Jetset UI implementation, not a claim of API or behavioral compatibility.

## Inventory

The local component barrel exposes 165 names, including compatibility aliases; it has 162 component/helper modules. The Nuxt UI v4 component docs contain 135 component pages. All 135 have a local counterpart: 132 have a matching module filename, while these three use a different module name or are represented as a component family:

| Nuxt UI name | Jetset UI name                                                                       |
| ------------ | ------------------------------------------------------------------------------------ |
| `Input`      | `TextInput` (also exported as `Input`)                                               |
| `Error`      | `ErrorPage` (also exported as `Error`)                                               |
| `FormField`  | `FormField` from `field.js`                                                          |
| `Theme`      | `Theme` from `theme-component.js`                                                    |
| `Chat`       | several smaller pieces: `ChatMessage`, `ChatPrompt`, `ChatTool`, and related classes |

`AccordionItem`, `AppShell`, and `ThemeSwitcher` are Jetset UI helpers rather than separate Nuxt UI component pages. The `Prose*` classes are Jetset's explicit typography primitives; Nuxt UI documents typography separately and also uses MDC prose components. `Heading` and `Paragraph` are additional Jetset primitives. These helpers should not be presented as one-to-one Nuxt UI components.

## Catalog mapping

Names below are the Nuxt UI v4 component pages and their corresponding Jetset UI exports. Nuxt UI's `Chat` page describes a family, not a single class.

| Nuxt UI category | Component pages represented in Jetset UI                                                                                                                                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout           | App, Container, Error, Footer, Header, Main, Sidebar, Splitter, Theme                                                                                                                                                                                                         |
| Element          | Alert, Avatar, AvatarGroup, Badge, Banner, Button, Calendar, Card, Chip, Collapsible, FieldGroup, Icon, Kbd, Progress, ProgressGroup, Separator, Skeleton, Toggle, ToggleGroup                                                                                                |
| Form             | Checkbox, CheckboxGroup, ColorPicker, FileUpload, Form, FormField, Input, InputDate, InputMenu, InputNumber, InputRating, InputTags, InputTime, Listbox, PinInput, RadioGroup, Select, SelectMenu, Slider, Switch, Textarea                                                   |
| Data             | Accordion, Carousel, Chart, Empty, Marquee, ScrollArea, Table, Timeline, Tree, User                                                                                                                                                                                           |
| Navigation       | Breadcrumb, CommandPalette, FooterColumns, Link, NavigationMenu, Pagination, Stepper, Tabs                                                                                                                                                                                    |
| Overlay          | ContextMenu, Drawer, DropdownMenu, Modal, Popover, Slideover, Toast, Tooltip                                                                                                                                                                                                  |
| Page             | AuthForm, BlogPost, BlogPosts, ChangelogVersion, ChangelogVersions, Page, PageAnchors, PageAside, PageBody, PageCard, PageColumns, PageCTA, PageFeature, PageGrid, PageHeader, PageHero, PageLinks, PageList, PageLogos, PageSection, PricingPlan, PricingPlans, PricingTable |
| Dashboard        | DashboardGroup, DashboardNavbar, DashboardPanel, DashboardResizeHandle, DashboardSearch, DashboardSearchButton, DashboardSidebar, DashboardSidebarCollapse, DashboardSidebarToggle, DashboardToolbar                                                                          |
| AI Chat          | ChatAttachment, ChatMessage, ChatMessages, ChatPalette, ChatPrompt, ChatPromptSubmit, ChatReasoning, ChatShimmer, ChatTool                                                                                                                                                    |
| Editor           | Editor, EditorDragHandle, EditorEmojiMenu, EditorMentionMenu, EditorSuggestionMenu, EditorToolbar                                                                                                                                                                             |
| Content          | ContentNavigation, ContentSearch, ContentSearchButton, ContentSurround, ContentToc                                                                                                                                                                                            |
| Color Mode       | ColorModeAvatar, ColorModeButton, ColorModeImage, ColorModeSelect, ColorModeSwitch                                                                                                                                                                                            |
| i18n             | LocaleSelect                                                                                                                                                                                                                                                                  |

## Parity gaps found

### Documentation coverage

The docs app now generates references and playgrounds for all 162 canonical widgets, in addition to the detailed examples previously authored for 26 components. Every catalog entry is linked. The playground exposes representative constructor values and uses Highlight.js for generated JavaScript. Nuxt UI still has richer documentation for integration-specific behavior and theme slots; Jetset does not claim feature parity.

### Component API and behavior

Local classes generally expose a deliberately smaller constructor API than Nuxt UI's props/slots/events. Examples from the current implementations:

| Component               | Nuxt UI v4 documents                                                                               | Current Jetset UI implementation                                                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button                  | Link behavior, color/variant/size, icons, avatars, active and loading states, native attributes    | Now has Nuxt-style semantic colors, six variants, five sizes, icons, loading, active, focus and disabled states; link/avatar integration remains absent |
| Alert                   | Title/description, icon/avatar, color/variant, close action                                        | Now has semantic color/variant recipes, default or custom icon, optional action and close callback; avatar integration remains absent                   |
| Badge                   | Label, color/variant/size, icon/avatar and chip                                                    | Now has semantic color/variant/size, icon and dot; avatar composition remains absent                                                                    |
| Avatar                  | Source/fallback, size, icon/text, alt, color and chip                                              | Now has size presets, two-letter fallback, image alt, icon, semantic colors and status chip; image-error fallback remains absent                        |
| Card                    | Header/body/footer, title/description and variant                                                  | Now supports title/description or custom header, body, footer, outline/soft/subtle variants and inset surface                                           |
| Input                   | Type, placeholder, color/variant/size, icons/avatar and native input behavior                      | Now shares field color/variant/size/focus/disabled recipes and supports invalid, readonly and highlight states; icon/avatar composition is still absent |
| Select                  | Options, value, color/variant/size, placeholder, icons and multiple selection                      | Now supports tuple/object/string options, placeholder, multiple, disabled and shared field styling; rich item visuals remain absent                     |
| Textarea                | Value, color/variant/size, autoresize, rows and native states                                      | Now supports shared field styling, rows, disabled, readonly, invalid and highlight; autoresize is absent                                                |
| Checkbox / RadioGroup   | Color/size, labels, descriptions, orientation, variants and disabled states                        | Now supports semantic color and size; RadioGroup adds list/card variants, descriptions, horizontal orientation and disabled state                       |
| Switch / Slider         | Color/size, labels, descriptions, disabled state and value behavior                                | Now supports semantic color/size, native switch state, labels/descriptions and disabled state; Slider remains a native range control                    |
| Tabs                    | Items, active value, color/variant/size, orientation, panels and disabled items                    | Now supports pill/link/underline treatments, orientation, disabled items, tab ARIA wiring and a panel helper                                            |
| Breadcrumb / Pagination | Items, separators, page ranges, controls and disabled state                                        | Breadcrumb supports custom separator and current-page semantics; Pagination supports previous/next, bounded ranges, ellipses and disabled state         |
| Tabs                    | Items, panel content, unmount behavior, color/variant/size/orientation                             | Selection buttons only; panel composition is left to the caller                                                                                         |
| Table                   | Data/columns, loading, sticky sections and row interactions                                        | Static columns and rows; visual treatment now uses shared table tokens                                                                                  |
| Calendar                | Single/multiple/range selection, month/year controls and view selection                            | A basic month grid and selected day                                                                                                                     |
| Overlay family          | Trigger/content composition, dismissal, placement, transitions and keyboard/accessibility behavior | Mostly simplified native dialog/details/popover patterns; behavior differs by component                                                                 |

These are intentional native Jetset implementations, not drop-in Vue component ports. The API should only be expanded where a useful Jetset equivalent can be provided.

### Theme and visual recipes

Nuxt UI has component-level theme slots, variants, colors and sizes. Jetset UI uses centralized recipes in `components/theme.js`, which is the right foundation, but the audit found **51 component modules with no direct `ui.*` recipe reference**. Some are structural or theme-aware adapters and do not need a standalone recipe; others (notably icon, content, dashboard, editor and overlay pieces) need an explicit visual review. This count is a review queue, not proof that every listed class is unstyled.

## Recommended next passes

1. Make the docs catalog mirror the Nuxt UI category order and include the full component inventory.
2. Continue the core element/form/navigation pass (Modal, Tooltip, Toggle, SelectMenu, InputMenu and the remaining compound controls).
3. Add a dedicated Jetset docs page for each component with a live example, constructor options, events/state, accessibility notes and token recipe.
4. Review the integration-heavy families (Dashboard, Chat, Editor, Content, Color Mode and i18n) separately; document any intentionally unsupported Nuxt-specific integrations rather than implying parity.
