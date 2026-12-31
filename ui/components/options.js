import { isReactive, toValue } from '../../dist/index.js'

// Transform an option without introducing a writable ref or a watcher for a literal.
function isDynamic(source) {
  return isReactive(source) || typeof source === 'function'
}

export function mapOption(source, transform) {
  return isDynamic(source) ? () => transform(toValue(source)) : transform(source)
}

export function recipeKey(source, recipes, fallback) {
  return mapOption(source, (value) => (Object.hasOwn(recipes, value) ? value : fallback))
}

export function combineOptions(first, second, transform) {
  return isDynamic(first) || isDynamic(second)
    ? () => transform(toValue(first), toValue(second))
    : transform(first, second)
}

export function colorVariant(color, variant, recipes, fallbackColor, fallbackVariant) {
  const resolvedColor = recipeKey(color, recipes, fallbackColor)
  const resolvedVariant = combineOptions(resolvedColor, variant, (key, value) =>
    Object.hasOwn(recipes[key], value) ? value : fallbackVariant,
  )
  return {
    color: resolvedColor,
    variant: resolvedVariant,
    classes: combineOptions(resolvedColor, resolvedVariant, (key, value) => recipes[key][value]),
  }
}
