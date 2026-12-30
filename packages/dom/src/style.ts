import type { Value } from '../../core/src/index.js'

// Use the browser's own declarations for property-name completion without external types.
type CSSProperty = Exclude<
  Extract<
    {
      [K in keyof CSSStyleDeclaration]: CSSStyleDeclaration[K] extends string ? K : never
    }[keyof CSSStyleDeclaration],
    string
  >,
  'cssText'
>
// Non-zero numeric values are restricted to common unitless native properties.
type UnitlessProperty =
  | 'animationIterationCount'
  | 'aspectRatio'
  | 'borderImageOutset'
  | 'borderImageSlice'
  | 'borderImageWidth'
  | 'columnCount'
  | 'fillOpacity'
  | 'flex'
  | 'flexGrow'
  | 'flexShrink'
  | 'fontWeight'
  | 'gridArea'
  | 'gridColumn'
  | 'gridColumnEnd'
  | 'gridColumnStart'
  | 'gridRow'
  | 'gridRowEnd'
  | 'gridRowStart'
  | 'lineHeight'
  | 'opacity'
  | 'order'
  | 'orphans'
  | 'scale'
  | 'stopOpacity'
  | 'strokeDashoffset'
  | 'strokeOpacity'
  | 'strokeWidth'
  | 'tabSize'
  | 'widows'
  | 'zIndex'
  | 'zoom'
export type Style = {
  [K in CSSProperty]?: Value<string | (K extends UnitlessProperty ? number : 0) | null | undefined>
} & {
  [K in `--${string}`]?: Value<string | number | null | undefined>
}
export type StyleInput = Style | readonly StyleInput[]
export type StyleDeclaration = Value<string | number | null | undefined>

export function writeStyle(
  el: HTMLElement,
  value: string | number | null | undefined,
  property: string,
): void {
  const serialized = value == null ? '' : String(value)
  if (property.startsWith('--')) {
    if (el.style.getPropertyValue(property) === serialized) return
    if (value == null) el.style.removeProperty(property)
    else el.style.setProperty(property, serialized)
  } else if (Reflect.get(el.style, property) !== serialized) {
    Reflect.set(el.style, property, serialized)
  }
}
