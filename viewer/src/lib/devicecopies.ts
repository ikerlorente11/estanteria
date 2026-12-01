import { reactive } from 'vue'

/**
 * What this device has of the server's items: a file of the shelf that went up to the server (something downloaded
 * from a catalog or Telegram, which is always kept here first and then goes up; or a file of this device uploaded by
 * hand). Both are the same file, so the server's item counts as being on this device: its menus do not offer to
 * download it again, deleting it «from this device» deletes that file, and it is read from here.
 *
 * By the server's id, the shelf's id of its copy. Kept in this device; a copy deleted since is simply not on the
 * shelf any more (see deviceCopyOf).
 */
const COPIES_KEY = 'estanteria.uploads.copies'

const copies = reactive<Record<number, number>>((() => {
  let kept: Record<string, number> = {}
  try { kept = JSON.parse(localStorage.getItem(COPIES_KEY) || '{}') } catch (_) { return {} }
  // one server item for each file here: the latest it went up as (the server's ids grow), if it was kept twice
  const latest = new Map<number, number>()
  for (const [server, local] of Object.entries(kept)) latest.set(local, Math.max(latest.get(local) ?? 0, Number(server)))
  return Object.fromEntries([...latest].map(([local, server]) => [server, local]))
})())

function save() {
  try { localStorage.setItem(COPIES_KEY, JSON.stringify(copies)) } catch (_) { /* this session only */ }
}

/** The file `localId` of this device is the server's item `serverId` (it went up as it). */
export function rememberCopy(localId: number, serverId: number): void {
  if (!localId || !serverId) return
  // a file of this device is one item of the server: the one it went up as before (deleted there since, and the file
  // downloaded again, which here keeps its id) is no longer it
  let changed = copies[serverId] !== localId
  for (const [server, local] of Object.entries(copies)) {
    if (local === localId && Number(server) !== serverId) { delete copies[Number(server)]; changed = true }
  }
  if (!changed) return
  copies[serverId] = localId
  save()
}

/** The shelf's id of the copy this device has of the server's item `serverId`, if it is still on the shelf. */
export function deviceCopyOf(shelf: { has(id: number): boolean } | null | undefined, serverId: number): number | undefined {
  const local = copies[serverId]
  return local !== undefined && shelf?.has(local) ? local : undefined
}

/** The server's item a file of this device went up as, if it is known. */
export function serverIdOf(localId: number): number | undefined {
  for (const [server, local] of Object.entries(copies)) if (local === localId) return Number(server)
  return undefined
}

/** The server's items this device has a copy of (on the shelf now). */
export function serverIdsWithCopies(shelf: { has(id: number): boolean } | null | undefined): number[] {
  return Object.entries(copies).filter(([, local]) => shelf?.has(local)).map(([server]) => Number(server))
}
