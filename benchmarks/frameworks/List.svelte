<script lang="ts">
  import type { Row } from '../contract'
  let rows: Row[] = $state.raw([])
  export function setRows(next: Row[]) {
    rows = next
  }
</script>

<div>
  {#each rows as row (row.id)}
    <div><span>{row.id}</span><span>{row.label}</span></div>
  {/each}
</div>
