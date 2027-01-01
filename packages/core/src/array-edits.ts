// Only arrays used by a mapping need a structural change cursor.
const edits = new WeakMap<object, { version: number; first: number; observed: boolean }>()

export function markEdit(target: object, first: number) {
  const edit = edits.get(target)
  if (!edit) return
  if (edit.observed) {
    edit.version++
    edit.first = first
    edit.observed = false
  } else edit.first = Math.min(edit.first, first)
}

export interface MappingCursor {
  source: object
  version: number
  length: number
}

// Coalesce writes until the first reader. A subscriber that missed a version
// cannot prove its prefix is intact and must enumerate the whole array.
export function readEdits(
  source: object,
  target: object,
  length: number,
  previous?: MappingCursor,
) {
  let edit = edits.get(target)
  if (!edit) {
    edit = { version: 0, first: 0, observed: true }
    edits.set(target, edit)
  }
  edit.observed = true
  const shared = previous ? Math.min(previous.length, length) : 0
  const reusable =
    previous?.source === source && edit.version === previous.version + 1 && edit.first >= shared
  return {
    prefix: reusable ? shared : 0,
    cursor: { source, version: edit.version, length },
  }
}
