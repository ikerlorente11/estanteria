/**
 * Where what is downloaded from a catalog goes (a book, a comic, a chapter packed as a CBZ):
 *  - an app (it has a shelf and a network of its own): this device's shelf, as always; with a server of its own
 *    connected, it goes up to the server's reading folder too (where the rest is), so every device has it;
 *  - the web of a server (no device): the service fetches it into the person's reading folder itself (keep.py),
 *    and what is there is known by the server, not by this browser.
 * A file the page fetches by itself (`stream`: a file of Telegram, which only this device can reach) goes the
 * same way, except that on the web it is this browser that sends it up, a piece at a time (/api/uploads).
 * Either way the answer is the id of an item that opens with the readers of always.
 */
import type { Api, Item } from './api.ts'
import { reactive } from 'vue'
import { cancelled, catalogGot, catalogGotFrom, catalogMeta, type CatalogMeta } from './catalogdownloads.ts'
import { t } from './i18n.ts'
import { rememberCopy } from './devicecopies.ts'
import { catalogFolder, isLocal, seriesOfTitle } from './local.ts'
import { inPieces, writeStream, type StreamSource } from './net.ts'
import { authOf } from './netimages.ts'
import type { Store } from './store.ts'
import { storeZip } from './zipstore.ts'

export type KeepProgress = (done: number, total: number) => void

export interface ChapterToKeep {
  /** the pages' addresses, in order */
  pages: string[]
  /** the ComicInfo.xml that says what it is */
  comicInfo: string
  /** the CBZ's file name */
  name: string
}

export interface Keeper {
  /** the device's shelf, or the server's reading folder (for what the buttons say) */
  where: 'device' | 'server'
  /** what was kept with this id is still there */
  has(id: number | undefined): boolean
  /** the item kept for an entry of a catalog (its key), if there is one now: this device's copy, else the server's */
  gotOf(key: string): number | undefined
  item(id: number): Promise<Item | null>
  /** the file at `url`, kept as `name`; `key`: the entry's in its catalog */
  file(key: string, url: string, name: string, meta: CatalogMeta, progress: KeepProgress, signal: AbortSignal): Promise<number>
  chapter(key: string, chapter: ChapterToKeep, meta: CatalogMeta, progress: KeepProgress, signal: AbortSignal): Promise<number>
  /** a file the page fetches by itself, a piece at a time (a file of Telegram), kept as `name`; `key`: the entry's
   * in its catalog, which the server remembers too, so that every device knows it is kept */
  stream(key: string, file: StreamSource, name: string, meta: CatalogMeta, progress: KeepProgress, signal: AbortSignal): Promise<number>
  /** asks again what was kept (the server's keeper: what it fetched by itself meanwhile) */
  load?(): Promise<void>
  /** an app: the server's item of what was just kept here, once it went up (null: no server, or it did not go up).
   * What is put in a collection right after keeping it is put there with it, so every device has it. */
  uploaded?(id: number): Promise<Item | null>
  /** an app: what was kept here is being taken off this device before it got to the server: it must not stay there
   * (its upload is cut; if the server takes it all the same, what it made of it is deleted) */
  discard?(id: number): void
  /** an app: sends up again what was kept here and did not get to the server (offline, the server down, or one that
   * did not take that kind yet), quietly; `store` is the one in use now (its api, the server's) */
  resume?(store: Store): Promise<void>
}

const seriesFolder = (meta: CatalogMeta) => meta.series || seriesOfTitle(meta.title)
/** the folders of the server something went up to while the app runs: the server's list (state.status.folders) only
 * has them once it is asked again, and a second thing of the same series must not make another folder spelled
 * otherwise («El jueves» beside «El Jueves») */
const madeFolders = new Set<string>()

/** What was kept here and has not got to the server yet, by its id here: the key it goes up with (what the page
 * fetched by itself, see Keeper.stream), or null. Kept in this device until the server has it. */
const PENDING_KEY = 'estanteria.uploads.pending'
/** the videos kept before there was this list (when the server did not take videos yet) were put in it once */
const SEEDED_KEY = 'estanteria.uploads.seeded'
const pending: Record<string, string | null> = (() => { try { return JSON.parse(localStorage.getItem(PENDING_KEY) || '{}') } catch (_) { return {} } })()
function savePending() { try { localStorage.setItem(PENDING_KEY, JSON.stringify(pending)) } catch (_) { /* this session only */ } }
function seedPending() {
  try { if (localStorage.getItem(SEEDED_KEY)) return } catch (_) { return }
  for (const [key, id] of Object.entries(catalogGot)) {
    if (catalogMeta[id]?.kind === 'video' && isLocal(id) && !(String(id) in pending)) pending[id] = key
  }
  savePending()
  try { localStorage.setItem(SEEDED_KEY, '1') } catch (_) { /* again next time */ }
}

// ---- an app: this device's shelf (and the server, when one is connected) ----
const devices = new WeakMap<object, Keeper>()

function deviceKeeper(store: Store): Keeper {
  const shelf = store.shelf!
  const net = store.net!
  // up to the server one after another, behind the downloads (the folders of a new series are made once)
  let ups: Promise<void> = Promise.resolve()
  let told = false
  /** what went up of what was kept here, by its id here (see Keeper.uploaded) */
  const upped = new Map<number, Promise<Item | null>>()
  /** what is on its way up in this run (resume does not send it twice) */
  const going = new Set<number>()
  let resuming = false
  /** taken off this device while on their way up: what the server makes of them is deleted (see Keeper.discard) */
  const discarded = new Set<number>()
  /** the server's file just made of one that was discarded: deleted */
  const undo = (id: number) => { store.api.deleteItem(id).catch(() => {}).finally(refresh) }
  /** what the server says it kept from catalogs was matched once with what is here (see resume) */
  let matched = false
  /** the library asked again (in the background), so what was just kept shows at once: this device's «Descargas»
   * and, once it went up, the server's folder of it (without it, only after reloading the page) */
  const refresh = () => { Promise.resolve().then(() => store.refresh?.()).catch(() => {}) }
  /** `key`: only for what the page fetched by itself (see Keeper.stream); the rest goes up as always, without it.
   * Until the server has it, it is pending (see resume); `quiet`: sent again by resume, without telling. */
  function toServer(item: Item, meta: CatalogMeta, key?: string, quiet = false) {
    if (!store.state.server) return
    let done: (it: Item | null) => void = () => {}
    upped.set(item.id, new Promise((r) => { done = r }))
    pending[item.id] = key ?? null
    savePending()
    going.add(item.id)
    const gotThere = () => { delete pending[item.id]; savePending() }
    ups = ups.then(async () => {
      if (!store.state.server) { going.delete(item.id); return done(null) }
      // taken off this device before its turn came: nothing to send
      if (!shelf.has(item.id)) { discarded.delete(item.id); gotThere(); going.delete(item.id); return done(null) }
      const folder = catalogFolder(meta, [...(store.state.status?.folders || []), ...madeFolders])
      const dest = `${folder}/${item.name}`
      const started = Date.now() / 1000
      try {
        const up = (await shelf.backend.upload(item.id, dest, () => {}, key)).item
        if (discarded.delete(item.id)) {
          // taken off this device while it went up, and it got there all the same: not wanted there either
          gotThere()
          if (up) undo(up.id)
          return done(null)
        }
        // the server's item is this same file: it counts as being on this device (see devicecopies)
        if (up) rememberCopy(item.id, up.id)
        done(up)
        madeFolders.add(folder)
        gotThere()
        refresh()
      } catch (err: any) {
        const there409 = err?.status === 409 || /ya hay/i.test(String(err?.message || err))
        if (discarded.delete(item.id)) {
          gotThere()
          done(null)
          // its upload was cut, but the server may have had it all and kept it: the file of that name it made since
          // (one that was there before is not this one: that is the «it is there already» answer)
          if (!there409) {
            const name = item.name.toLowerCase()
            const made = await Promise.resolve().then(() => store.api.items({ folder, direct: true, source: 'archivador', limit: 1000 }))
              .then((got) => got.find((i) => (i.name || '').toLowerCase() === name && (i.added || 0) >= started - 5) || null).catch(() => null)
            if (made) undo(made.id)
          }
          return
        }
        if (there409) {
          // it is there already (downloaded again, or on another device before): that one is this file too
          gotThere()
          const name = item.name.toLowerCase()
          const there = await Promise.resolve().then(() => store.api.items({ folder, direct: true, source: 'archivador', limit: 1000 }))
            .then((got) => got.find((i) => (i.name || '').toLowerCase() === name) || null).catch(() => null)
          if (there) { rememberCopy(item.id, there.id); refresh() }
          return done(there)
        }
        done(null)
        // taken off this device while it went up (its upload cut): not a failure, and nothing left to send
        if (!shelf.has(item.id)) return gotThere()
        if (quiet) return
        // a server that does not take videos yet (an older one): it stays here, and goes up once it does
        if (meta.kind === 'video' && /no lee ese tipo/i.test(String(err?.message || err))) {
          store.notify(t('{server} aún no guarda vídeos: «{title}» se queda en este dispositivo.', { server: store.serverName || t('tu servidor'), title: meta.title }))
          return
        }
        if (!told) store.notify(t('No se pudo subir «{title}» a {server}: {error}', { title: meta.title, server: store.serverName || t('tu servidor'), error: err?.message || String(err) }), true)
        told = true
      } finally {
        going.delete(item.id)
      }
    })
  }
  // what the server kept (by hand on another device, or a followed series): its items, openable while connected
  const serverGot = reactive<Record<string, number>>({})
  return {
    where: 'device',
    has: (id) => id !== undefined && shelf.has(id),
    uploaded: (id) => upped.get(id) || Promise.resolve(null),
    discard(id) {
      if (!(String(id) in pending)) return
      discarded.add(id)
      shelf.backend.cancelUpload?.(id).catch(() => {})
    },
    async resume(now) {
      if (resuming || !now.state.server || !now.state.connected || now.api.standalone) return
      resuming = true
      try {
        seedPending()
        const ids = Object.keys(pending).map(Number).filter((id) => !going.has(id))
        // what goes up with its key gets a free name on the server (never «it is there already»): asked first
        const ask = !matched || ids.some((id) => pending[id])
        const got = ask ? await now.api.keptFromCatalogs() : {}
        if (ask && !matched) {
          // what was kept here and went up before this device remembered its server item (see devicecopies)
          matched = true
          for (const [key, id] of Object.entries(catalogGot)) if (got[key] !== undefined && shelf.has(id)) rememberCopy(id, got[key])
        }
        if (!ids.length) return
        for (const id of ids) {
          const key = pending[id]
          const item = shelf.has(id) ? (shelf.item(id) as Item | null) : null
          const meta = catalogMeta[id]
          if (!item || !meta || (key && got[key] !== undefined)) { delete pending[id]; continue }
          toServer(item, meta, key || undefined, true)
        }
        savePending()
      } catch (_) {
        /* the server does not answer: next time */
      } finally {
        resuming = false
      }
    },
    gotOf(key) {
      const here = catalogGot[key]
      if (here !== undefined && shelf.has(here)) return here
      return store.state.server ? serverGot[key] : undefined
    },
    item: async (id) => (isLocal(id) ? (shelf.item(id) as Item) || null : store.api.item(id).catch(() => null)),
    async load() {
      if (!store.state.server || store.api.standalone) return
      const got = await store.api.keptFromCatalogs()
      for (const k of Object.keys(serverGot)) delete serverGot[k]
      Object.assign(serverGot, got)
    },
    async file(_key, url, name, meta, progress, signal) {
      const uri = await net.download(url, name, authOf(url), progress, seriesFolder(meta), signal)
      const [item] = await shelf.addFiles([uri])
      toServer(item, meta)
      refresh()
      return item.id
    },
    async chapter(_key, chapter, meta, progress, signal) {
      const files: { name: string; data: Uint8Array }[] = []
      progress(0, chapter.pages.length)
      for (const [i, url] of chapter.pages.entries()) {
        if (signal.aborted) throw cancelled()
        const res = await net.fetch(url, { headers: { Accept: 'image/*', ...authOf(url) } })
        if (!res.ok) throw new Error(t('la página {n} respondió {status}', { n: i + 1, status: res.status }))
        const ext = (url.match(/\.(jpe?g|png|webp|gif|avif)(?:$|\?)/i)?.[1] || 'jpg').toLowerCase()
        files.push({ name: `${String(i + 1).padStart(3, '0')}.${ext}`, data: new Uint8Array(await res.arrayBuffer()) })
        progress(i + 1, chapter.pages.length)
      }
      if (signal.aborted) throw cancelled()
      files.unshift({ name: 'ComicInfo.xml', data: new TextEncoder().encode(chapter.comicInfo) })
      const zip = storeZip(files)
      const uri = await net.save(chapter.name, new Blob([zip.buffer as ArrayBuffer], { type: 'application/vnd.comicbook+zip' }), seriesFolder(meta))
      const [item] = await shelf.addFiles([uri])
      toServer(item, meta)
      refresh()
      return item.id
    },
    async stream(key, file, name, meta, progress, signal) {
      const uri = await writeStream(net, name, seriesFolder(meta), file, progress, signal)
      const [item] = await shelf.addFiles([uri])
      toServer(item, meta, key)
      refresh()
      return item.id
    },
  }
}

/** A piece sent up again when the line failed or the server stumbled (not when it refused it). */
async function sendPiece(api: Api, id: string, offset: number, piece: Uint8Array, signal: AbortSignal): Promise<number> {
  for (let attempt = 1; ; attempt++) {
    try {
      return (await api.uploadPiece(id, offset, piece)).offset
    } catch (err: any) {
      if (signal.aborted) throw cancelled()
      // it got there although the answer did not (the server says where it expects the next one)
      const expected = err?.status === 409 ? Number(String(err.message).match(/(\d+)/)?.[1]) : NaN
      if (expected === offset + piece.length) return expected
      if ((err?.status && err.status < 500) || attempt >= 3) throw err
      await new Promise((r) => setTimeout(r, 1500 * attempt))
    }
  }
}

// ---- the web of a server: the service keeps it in the reading folder ----
/** The keeper of the web: `load` asks the server what was kept already (call it once connected). */
export function serverKeeper(api: Api, state: Store['state']): Keeper & { load(): Promise<void> } {
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
  async function follow(start: Promise<import('./api.ts').KeepJob>, progress: KeepProgress, signal: AbortSignal): Promise<number> {
    let job = await start
    const stop = () => { api.cancelKeepJob(job.id).catch(() => {}) }
    signal.addEventListener('abort', stop, { once: true })
    try {
      for (;;) {
        if (job.state === 'done' && job.item) return job.item
        if (job.state === 'error') throw new Error(job.error || t('No se pudo guardar'))
        if (job.state === 'cancelled' || signal.aborted) throw cancelled()
        progress(job.done, job.total)
        await sleep(900)
        job = await api.keepJob(job.id)
      }
    } finally {
      signal.removeEventListener('abort', stop)
    }
  }
  const folders = () => [...(state.status?.folders || []), ...madeFolders]
  return {
    where: 'server',
    has: (id) => id !== undefined,
    gotOf: (key) => catalogGot[key],
    item: (id) => api.item(id).catch(() => null),
    async load() { catalogGotFrom(await api.keptFromCatalogs()) },
    file(key, url, name, meta, progress, signal) {
      return follow(api.keepFile({ key, url, headers: authOf(url), folder: catalogFolder(meta, folders()), name, title: meta.title }), progress, signal)
    },
    chapter(key, chapter, meta, progress, signal) {
      return follow(api.keepChapter({ key, pages: chapter.pages.map((url) => ({ url, headers: authOf(url) })), comic_info: chapter.comicInfo,
                                      folder: catalogFolder(meta, folders()), name: chapter.name, title: meta.title }), progress, signal)
    },
    // the service cannot reach it (only this browser can): it goes up from here, in the service's pieces
    async stream(key, file, name, meta, progress, signal) {
      const folder = catalogFolder(meta, folders())
      const up = await api.startUpload({ path: `${folder}/${name}`, size: file.size, key })
      madeFolders.add(folder)
      let fetched = 0
      let offset = 0
      try {
        progress(0, file.size)
        const counted = (async function* () {
          for await (const bytes of file.read(signal)) {
            progress((fetched += bytes.length), file.size)
            yield bytes
          }
        })()
        for await (const piece of inPieces(counted, up.chunk)) offset = await sendPiece(api, up.id, offset, piece, signal)
        if (signal.aborted) throw cancelled()
        const done = await api.finishUpload(up.id)
        if (!done.item) throw new Error(t('Se guardó en {path}, pero el servidor todavía no lo enseña', { path: done.path }))
        return done.item.id
      } catch (err) {
        api.cancelUpload(up.id).catch(() => {})
        throw signal.aborted ? cancelled() : err
      }
    },
  }
}

/** What was kept here and has not got to the server yet (its ids here): it goes up in a moment, or once it can. */
export function pendingUploads(): number[] {
  return Object.keys(pending).map(Number)
}

/** An app, connected to its server: what was kept here and did not get there goes up now (see Keeper.resume). */
export function resumeUploads(store: Store): void {
  if (!store.state.server || store.platform === 'web') return
  keeperOf(store)?.resume?.(store).catch(() => {})
}

/** Where this app keeps what comes from catalogs, or null when it cannot keep anything. */
export function keeperOf(store: Store): Keeper | null {
  if (store.keeper) return store.keeper
  if (!store.shelf || !store.net) return null
  const key = store.shelf as object
  let k = devices.get(key)
  if (!k) devices.set(key, (k = deviceKeeper(store)))
  return k
}
