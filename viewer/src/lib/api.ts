/** La Estantería's API (see service/app.py). The host says how each call is authorised: the OpenCloud web
 * app with its session's bearer token, the desktop and Android apps with HTTP basic (user + app token). */

import { t } from './i18n.ts'

export type Kind = 'comic' | 'manga' | 'pdf' | 'book' | 'video'
/** comics: cbz, cbr, cb7, cbt and folders of images; documents by pages: pdf and djvu (djvu only from the service);
 * books: epub, mobi (also azw, azw3, prc), fb2, fbz and txt; videos (kept from Telegram, say): mp4, webm, mkv, mov */
export type Format = 'cbz' | 'cbr' | 'cb7' | 'cbt' | 'folder' | 'pdf' | 'djvu' | 'epub' | 'mobi' | 'fb2' | 'fbz' | 'txt'
  | 'mp4' | 'webm' | 'mkv' | 'mov'
export type Direction = 'ltr' | 'rtl'

export interface Progress {
  page: number | null
  /** a book: where in the text (EPUB CFI) */
  location: string | null
  percent: number
  finished: boolean
  device: string | null
  updated: number
}

export interface Item {
  id: number
  /** null: the user's own Archivador; else one of their outside libraries */
  source_id: number | null
  path: string
  folder: string
  name: string
  format: Format
  kind: Kind
  size: number
  modified: number
  title: string
  series: string | null
  number: number | null
  author: string | null
  year: number | null
  summary: string | null
  pages: number
  direction: Direction
  cover: boolean
  state: 'listed' | 'ready' | 'error'
  error: string | null
  added: number
  updated: number
  meta: Record<string, unknown>
  progress: Progress | null
}

export type BookmarkKind = 'bookmark' | 'note' | 'highlight'

export interface Bookmark {
  id: number
  /** a bookmark (a page or a point), a note (on a page or a passage) or a highlight (a passage) */
  kind: BookmarkKind
  page: number | null
  /** a book: an EPUB CFI (a point) or a CFI range (a passage) */
  location: string | null
  /** the passage's text, or the chapter's name */
  excerpt: string
  note: string
  created: number
  updated: number | null
  /** a bookmark of a file of a device (not the server's): the same one on every device (see offline.ts) */
  uid?: string
}

export interface ItemDetail extends Item {
  /** [width, height] of every page, to plan double pages before loading them (empty when unknown) */
  page_sizes: [number, number][]
  bookmarks: Bookmark[]
}

export interface Series {
  series: string
  items: number
  finished: number
  cover_item: number
  cover: boolean
  modified: number
  added: number
  last_read: number | null
}

export type SourceKind = 'komga' | 'kavita' | 'opds' | 'opds2' | 'audiobookshelf' | 'suwayomi' | 'webdav' | 'local'

export interface Source {
  id: number
  kind: SourceKind | CatalogKind
  /** true: what the user kept from a public catalogue (servers before 2026-11; none now) */
  catalog?: boolean
  label: string
  name: string
  url: string
  username: string
  config: Record<string, unknown>
  enabled: boolean
  scanned: number | null
  scan_error: string | null
  info: { name?: string; version?: string }
  items: number
  supports_progress: boolean
  created: number
  updated: number
}

export interface SourceKindInfo {
  kind: SourceKind
  label: string
  fields: ('url' | 'username' | 'secret')[]
  secret_label: string
  supports_progress: boolean
}

/** What a server used to keep from a public catalogue (now read by the apps themselves, see catalogs.ts). */
export type CatalogKind = 'gutenberg' | 'archive' | 'mangadex'

export interface LibraryStatus {
  connected: boolean
  username: string
  scanned: number | null
  scan_error: string | null
  total: number
  pending: number
  errors: number
  folders: string[]
  archivador: { total: number; pending: number; errors: number }
  sources: Source[]
  /** the folders of each library of this device, by its source id (the desktop) */
  local_folders?: Record<string, string[]>
}

export interface ItemQuery {
  q?: string
  series?: string
  folder?: string
  kind?: Kind
  sort?: 'series' | 'title' | 'added' | 'modified'
  limit?: number
  offset?: number
  /** 'archivador', 'external' (every outside library and catalogue), or a source id */
  source?: string
  /** only what is right in `folder`, not in its subfolders */
  direct?: boolean
}

export interface ProgressUpdate {
  page?: number | null
  location?: string | null
  percent?: number
  finished?: boolean
  /** this device's name («móvil», «escritorio», «web»): where it was read */
  device?: string
  /** when it was read, on this device's clock (seconds since 1970): what was read later wins, on any device */
  updated?: number
}

/** What an app that keeps items for reading offline plugs into the API (see offline.ts). */
export interface ApiOffline {
  /** a URL of a kept image or file, fetched instead of the service's */
  local(path: string): string | null
  /** the answer to a GET when the service does not answer (undefined: none); `always`: answer even with nothing kept
   * (an app without a server: an empty shelf is still an answer) */
  fallback(path: string, always?: boolean): unknown
  /** a change made when the service does not answer, kept for later (undefined: cannot) */
  write(method: string, path: string, body: unknown): unknown
  /** what the service answered */
  seen(method: string, path: string, data: unknown): void
  /** whether the service answers */
  online(ok: boolean): void
  /** the id the service gave a bookmark made offline (temporary ids are below 0) */
  bookmarkId?(id: number): number
  /** the answer for what only this device has (the files of this device), with or without connection */
  own?(method: string, path: string, body: unknown): unknown
  /** the answer with what this device adds to it (its own files) */
  merge?(method: string, path: string, data: unknown): unknown
}

/** Answers that mean the service is not there (the proxy in front answers instead). */
const UNREACHABLE = new Set([502, 503, 504, 520, 521, 522, 523, 524, 530])

/** What a library with nothing in it answers (an app with no library and no files of its own yet). */
function emptyAnswer(path: string): unknown {
  const base = path.split('?')[0]
  if (base === '/api/library') {
    return { connected: false, username: '', scanned: null, scan_error: null, total: 0, pending: 0, errors: 0, folders: [], archivador: { total: 0, pending: 0, errors: 0 }, sources: [] }
  }
  if (['/api/series', '/api/continue', '/api/recent', '/api/items', '/api/sources', '/api/sources/kinds'].includes(base)) return []
  return undefined
}

/** What only a server of its own does (its catalogs, outside libraries, scanning the Archivador…), asked
 * without one. */
export function noServer(): Error {
  const err: any = new Error(t('Para esto hace falta conectar un servidor propio (en Bibliotecas).'))
  err.status = 0
  err.noServer = true
  return err
}

function unreachable(cause?: unknown): Error {
  const err: any = new Error(t('Sin conexión con el servidor'))
  err.offline = true
  err.status = 0
  err.cause = cause
  return err
}

/** Something the service is fetching into the reading folder for the web (see keeper.ts). */
export interface KeepJob {
  id: string
  key: string
  title: string
  unit: 'bytes' | 'pages'
  done: number
  total: number
  state: 'waiting' | 'running' | 'done' | 'error' | 'cancelled'
  error: string
  /** the item it became, once done */
  item: number | null
  path: string | null
}

/** A series of a catalog followed: the server fetches its new chapters by itself (see follows.ts). */
export interface Follow {
  id: number
  catalog: string
  protocol: 'mangadex' | 'suwayomi' | 'opds'
  series_id: string
  address: string
  title: string
  folder: string
  language: string
  cover: string | null
  enabled: boolean
  created: number
  checked: number | null
  check_error: string | null
  next_check: number
  /** in the catalog (one per number), of them in the reading folder, and fetched since last looked */
  chapters: number
  kept: number
  new: number
  /** fetching now: how far */
  going: { done: number; total: number; percent: number } | null
}
export interface FollowRequest {
  catalog: string
  protocol: 'mangadex' | 'suwayomi' | 'opds'
  series_id: string
  address: string
  title: string
  folder: string
  language?: string
  web?: string
  cover?: string | null
  suwayomi_url?: string
  suwayomi_username?: string
  suwayomi_secret?: string
  /** an OPDS feed's: the headers its library asks for (its credential) */
  headers?: Record<string, string>
}

export class Api {
  /** Set by an app that keeps items for reading offline. */
  offline?: ApiOffline

  /** `authorization`: the Authorization header to send; `mintAppToken`: how to get an app token of the
   * user for the indexer (only the OpenCloud web app can; the others already hold one). */
  readonly baseUrl: string
  private authorization: () => string
  private mintAppToken?: () => Promise<string>

  /** No server: the app reads what this device has (its shelf, what it kept) and asks nobody. */
  readonly standalone: boolean

  constructor(baseUrl: string, authorization: () => string, mintAppToken?: () => Promise<string>) {
    this.baseUrl = baseUrl
    this.authorization = authorization
    this.mintAppToken = mintAppToken
    this.standalone = false
  }

  /** The API of an app with no server connected: answered by `offline` (the shelf of this device and what
   * was kept from a server before), never over the network. */
  static onDevice(): Api {
    const api = new Api('', () => '')
    ;(api as { standalone: boolean }).standalone = true
    return api
  }

  /** Without a server at all: this device's answer, or an error that says a server is needed. */
  private onDeviceOnly<T>(path: string, init: RequestInit): T {
    const method = (init.method || 'GET').toUpperCase()
    let kept = !this.offline ? undefined
      : method === 'GET' ? this.offline.fallback(path, true)
      : this.offline.write(method, path, init.body ? JSON.parse(String(init.body)) : undefined)
    if (kept === undefined && method === 'GET') kept = emptyAnswer(path)
    if (kept === undefined) throw noServer()
    return (this.offline?.merge ? this.offline.merge(method, path, kept) : kept) as T
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    return { Authorization: this.authorization(), ...extra }
  }

  /** Without the service: the answer kept for it, if there is one. */
  private withoutService<T>(path: string, init: RequestInit, cause: unknown): T {
    this.offline?.online(false)
    const method = (init.method || 'GET').toUpperCase()
    const kept = !this.offline ? undefined
      : method === 'GET' ? this.offline.fallback(path)
      : this.offline.write(method, path, init.body ? JSON.parse(String(init.body)) : undefined)
    if (kept !== undefined) return (this.offline?.merge ? this.offline.merge(method, path, kept) : kept) as T
    throw unreachable(cause)
  }

  private async call<T>(path: string, init: RequestInit = {}): Promise<T> {
    const mine = this.offline?.own?.((init.method || 'GET').toUpperCase(), path, init.body ? JSON.parse(String(init.body)) : undefined)
    if (mine !== undefined) return mine as T
    if (this.standalone) return this.onDeviceOnly<T>(path, init)
    let res: Response
    try {
      res = await fetch(this.baseUrl + path, { ...init, headers: this.headers({ 'Content-Type': 'application/json', ...((init.headers as any) || {}) }) })
    } catch (err) {
      return this.withoutService<T>(path, init, err)
    }
    if (UNREACHABLE.has(res.status)) return this.withoutService<T>(path, init, res.status)
    this.offline?.online(true)
    if (!res.ok) {
      const detail = await res.json().then((b) => b.detail).catch(() => res.statusText)
      const err: any = new Error(typeof detail === 'string' ? detail : Array.isArray(detail) ? detail.map((d) => d.msg).join('; ') : res.statusText)
      err.status = res.status
      throw err
    }
    const data = await res.json()
    const method = (init.method || 'GET').toUpperCase()
    this.offline?.seen(method, path, data)
    return (this.offline?.merge ? this.offline.merge(method, path, data) : data) as T
  }

  /** A binary answer (a page, a cover, a book): the copy kept on this device if there is one, else
   * fetched with the session's credential. */
  async blob(path: string, signal?: AbortSignal): Promise<Blob> {
    const local = this.offline?.local(path)
    if (local) {
      try {
        const kept = await fetch(local, { signal })
        if (kept.ok) return kept.blob()
      } catch (err) { if ((err as any)?.name === 'AbortError') throw err }
    }
    if (this.standalone) throw noServer()
    let res: Response
    try {
      res = await fetch(this.baseUrl + path, { headers: this.headers(), signal })
    } catch (err) {
      if ((err as any)?.name === 'AbortError') throw err
      this.offline?.online(false)
      throw unreachable(err)
    }
    if (UNREACHABLE.has(res.status)) { this.offline?.online(false); throw unreachable(res.status) }
    if (!res.ok) {
      const detail = await res.json().then((b) => b.detail).catch(() => res.statusText)
      const err: any = new Error(typeof detail === 'string' ? detail : res.statusText)
      err.status = res.status
      throw err
    }
    return res.blob()
  }

  /** Makes sure the service holds an app token of this user (so its indexer can work alone): mints
   * one in OpenCloud the first time, when the host can; else just checks the credential works. */
  async ensureConnected(): Promise<void> {
    if (this.standalone) return
    const status = await this.call<{ connected: boolean }>('/api/cloud')
    if (status.connected || !this.mintAppToken) return
    const token = await this.mintAppToken()
    await this.call('/api/cloud/connect', { method: 'POST', body: JSON.stringify({ token }) })
  }

  /** The credential the host gives, as the service wants it. */
  static bearer(token: string): string { return `Bearer ${token}` }
  static basic(username: string, password: string): string {
    return 'Basic ' + btoa(unescape(encodeURIComponent(`${username}:${password}`)))
  }

  /**
   * What an app keeps to reach a server of its own: the user signs in with the account's own password, once, and the
   * server has the cloud make the app an app password (POST /api/cloud/app-password, `label`: what it is called in the
   * cloud's settings, where it can be revoked). The account's password is never kept. An older server without that
   * endpoint keeps what was typed, as before. A wrong user or password fails with `status` 401.
   */
  static async appPassword(fetcher: (url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) => Promise<Response>,
                           url: string, username: string, password: string, label: string): Promise<string> {
    const res = await fetcher(`${url.replace(/\/+$/, '')}/api/cloud/app-password`, {
      method: 'POST', headers: { Authorization: Api.basic(username, password), 'Content-Type': 'application/json' }, body: JSON.stringify({ label })
    })
    if (res.status === 404 || res.status === 405) return password
    if (!res.ok) {
      const err: any = new Error(await res.json().then((b) => b.detail).catch(() => `HTTP ${res.status}`))
      err.status = res.status
      throw err
    }
    return String((await res.json()).token || password)
  }

  library() { return this.call<LibraryStatus>('/api/library') }
  scan() { return this.call<LibraryStatus & { files: number; new: number; changed: number; removed: number }>('/api/library/scan', { method: 'POST' }) }

  items(query: ItemQuery = {}) {
    const params = new URLSearchParams()
    // an empty folder is the top of Lectura, so it travels; any other empty value means «no filter»
    for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && (v !== '' || k === 'folder')) params.set(k, String(v))
    const qs = params.toString()
    return this.call<Item[]>(`/api/items${qs ? `?${qs}` : ''}`)
  }
  series() { return this.call<Series[]>('/api/series') }
  continueReading(limit = 20) { return this.call<Item[]>(`/api/continue?limit=${limit}`) }
  recent(limit = 20) { return this.call<Item[]>(`/api/recent?limit=${limit}`) }
  item(id: number) { return this.call<ItemDetail>(`/api/items/${id}`) }

  coverPath(id: number) { return `/api/items/${id}/cover` }
  pagePath(id: number, n: number, width?: number) { return `/api/items/${id}/pages/${n}${width ? `?w=${width}` : ''}` }
  filePath(id: number) { return `/api/items/${id}/file` }

  setProgress(id: number, update: ProgressUpdate) {
    return this.call<Progress>(`/api/items/${id}/progress`, { method: 'PUT', body: JSON.stringify(update) })
  }
  clearProgress(id: number) { return this.call<{ ok: boolean }>(`/api/items/${id}/progress`, { method: 'DELETE' }) }
  addBookmark(id: number, bookmark: { kind?: BookmarkKind; page?: number | null; location?: string | null; excerpt?: string; note?: string }) {
    return this.call<Bookmark>(`/api/items/${id}/bookmarks`, { method: 'POST', body: JSON.stringify(bookmark) })
  }
  changeBookmark(id: number, bookmarkId: number, change: { kind?: BookmarkKind; note?: string }) {
    const path = `/api/items/${id}/bookmarks/${this.bookmarkId(bookmarkId)}`
    return this.markCall<Bookmark>(path, { method: 'PUT', body: JSON.stringify(change) })
  }
  deleteBookmark(bookmarkId: number) {
    return this.markCall<{ ok: boolean }>(`/api/bookmarks/${this.bookmarkId(bookmarkId)}`, { method: 'DELETE' })
  }

  /** A bookmark made offline keeps a temporary id (below 0) until it is sent: the one the service gave it. */
  private bookmarkId(id: number): number { return this.offline?.bookmarkId ? this.offline.bookmarkId(id) : id }

  /** A change to a bookmark not sent yet stays on this device (it changes what will be sent). */
  private async markCall<T>(path: string, init: RequestInit): Promise<T> {
    const mine = this.offline?.own?.(String(init.method), path, init.body ? JSON.parse(String(init.body)) : undefined)
    if (mine !== undefined) return mine as T
    if (/\/-\d+$/.test(path) && this.offline) {
      const kept = this.offline.write(String(init.method), path, init.body ? JSON.parse(String(init.body)) : undefined)
      if (kept !== undefined) return Promise.resolve(kept as T)
    }
    return this.call<T>(path, init)
  }

  sourceKinds() { return this.call<SourceKindInfo[]>('/api/sources/kinds') }
  sources() { return this.call<Source[]>('/api/sources') }
  addSource(source: { kind: SourceKind; name: string; url: string; username?: string; secret?: string; config?: Record<string, unknown> }) {
    return this.call<Source>('/api/sources', { method: 'POST', body: JSON.stringify(source) })
  }
  changeSource(id: number, change: { name?: string; url?: string; username?: string; secret?: string; config?: Record<string, unknown>; enabled?: boolean }) {
    return this.call<Source>(`/api/sources/${id}`, { method: 'PUT', body: JSON.stringify(change) })
  }
  deleteSource(id: number) { return this.call<{ ok: boolean }>(`/api/sources/${id}`, { method: 'DELETE' }) }
  scanSource(id: number) { return this.call<{ files: number; new: number; changed: number; removed: number }>(`/api/sources/${id}/scan`, { method: 'POST' }) }

  // ---- the person's settings kept in the server (the web: its libraries and catalogs, see prefs.ts) ----
  prefs() { return this.call<Record<string, string>>('/api/prefs') }
  savePrefs(change: { set: Record<string, string>; remove: string[] }) {
    return this.call<{ ok: boolean }>('/api/prefs', { method: 'PUT', body: JSON.stringify(change) })
  }
  /** A request to another server made by the service for the page (the web has no network of its own without
   * CORS): the answer as the service tells it (`X-Net-Status`, `X-Net-Url`), see `serverNet`. */
  netFetch(url: string, init?: { method?: string; headers?: Record<string, string>; body?: string }, signal?: AbortSignal): Promise<Response> {
    return fetch(`${this.baseUrl}/api/net`, {
      method: 'POST', signal,
      headers: this.headers({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ url, method: init?.method || 'GET', headers: init?.headers || {}, body: init?.body ?? null }),
    })
  }

  // ---- guests: friends who read the shared catalog of this server (only who administers it sees them) ----
  guests() { return this.call<import('./guests.ts').GuestsStatus>('/api/guests') }
  inviteGuest(name: string) { return this.call<import('./guests.ts').NewInvite>('/api/guests/invites', { method: 'POST', body: JSON.stringify({ name }) }) }
  /** another device for a guest who lost theirs: the same guest, with their extensions */
  inviteGuestDevice(id: number) { return this.call<import('./guests.ts').NewInvite>(`/api/guests/${id}/invites`, { method: 'POST' }) }
  dropGuestInvite(id: number) { return this.call<{ ok: boolean }>(`/api/guests/invites/${id}`, { method: 'DELETE' }) }
  dropGuest(id: number) { return this.call<{ ok: boolean }>(`/api/guests/${id}`, { method: 'DELETE' }) }

  // ---- series followed: their new chapters come by themselves ----
  follows() { return this.call<Follow[]>('/api/follows') }
  follow(req: FollowRequest) { return this.call<Follow>('/api/follows', { method: 'POST', body: JSON.stringify(req) }) }
  changeFollow(id: number, change: { enabled?: boolean; seen?: boolean }) {
    return this.call<Follow>(`/api/follows/${id}`, { method: 'PATCH', body: JSON.stringify(change) })
  }
  checkFollow(id: number) { return this.call<Follow>(`/api/follows/${id}/check`, { method: 'POST' }) }
  unfollow(id: number) { return this.call<{ ok: boolean }>(`/api/follows/${id}`, { method: 'DELETE' }) }

  // ---- what every device of the person shares (see sync.ts) ----
  sync(since: number) {
    return this.call<{ user: string; seq: number; more: boolean; changes: (import('./sync.ts').SyncRecord & { seq: number })[] }>(`/api/sync?since=${since}`)
  }
  syncPush(changes: import('./sync.ts').SyncRecord[]) {
    return this.call<{ kept: number; seq: number }>('/api/sync', { method: 'POST', body: JSON.stringify({ changes }) })
  }

  // ---- what the web keeps from the catalogs it reads by itself: fetched by the service into the reading folder ----
  keepFile(req: { key: string; url: string; headers?: Record<string, string>; folder: string; name: string; title?: string }) {
    return this.call<KeepJob>('/api/keep/file', { method: 'POST', body: JSON.stringify(req) })
  }
  keepChapter(req: { key: string; pages: { url: string; headers?: Record<string, string> }[]; comic_info: string; folder: string; name: string; title?: string }) {
    return this.call<KeepJob>('/api/keep/chapter', { method: 'POST', body: JSON.stringify(req) })
  }
  keepJob(id: string) { return this.call<KeepJob>(`/api/keep/jobs/${encodeURIComponent(id)}`) }
  cancelKeepJob(id: string) { return this.call<{ ok: boolean }>(`/api/keep/jobs/${encodeURIComponent(id)}`, { method: 'DELETE' }) }
  /** the item of each entry kept, by its key in the catalog */
  keptFromCatalogs() { return this.call<Record<string, number>>('/api/keep/got') }

  // ---- a file this page fetched by itself (a file of Telegram), up into the reading folder a piece at a time ----
  /** `path`: inside the reading folder; with `key` it is remembered as kept under it (and goes as « (2)» beside
   * a different file with that name) */
  startUpload(req: { path: string; size: number; key?: string }) {
    return this.call<{ id: string; path: string; chunk: number; offset: number }>('/api/uploads', { method: 'POST', body: JSON.stringify(req) })
  }
  /** the next piece, at `offset`; how much the server has now */
  async uploadPiece(id: string, offset: number, piece: Uint8Array): Promise<{ offset: number }> {
    if (this.standalone) throw noServer()
    let res: Response
    try {
      res = await fetch(`${this.baseUrl}/api/uploads/${encodeURIComponent(id)}?offset=${offset}`, {
        method: 'PUT', headers: this.headers({ 'Content-Type': 'application/octet-stream' }), body: piece as BodyInit })
    } catch (err) {
      throw unreachable(err)
    }
    if (!res.ok) {
      const detail = await res.json().then((b) => b.detail).catch(() => res.statusText)
      const err: any = new Error(typeof detail === 'string' ? detail : res.statusText)
      err.status = res.status
      throw err
    }
    return res.json()
  }
  /** A cover for an item that has none of its own (a video: the thumbnail Telegram has of it). */
  async setCover(id: number, image: Blob): Promise<void> {
    if (this.standalone) throw noServer()
    const res = await fetch(`${this.baseUrl}/api/items/${id}/cover`, { method: 'PUT', headers: this.headers({ 'Content-Type': image.type || 'image/jpeg' }), body: image })
    if (!res.ok) {
      const detail = await res.json().then((b) => b.detail).catch(() => res.statusText)
      const err: any = new Error(typeof detail === 'string' ? detail : res.statusText)
      err.status = res.status
      throw err
    }
  }
  /** An item's file, whole (a video to see), telling how much came: the copy kept on this device if there is one. */
  async fileBlob(id: number, path: string, progress: (done: number, total: number) => void, signal: AbortSignal): Promise<Blob> {
    const local = this.offline?.local(path)
    if (local) return this.blob(path, signal)
    if (this.standalone) throw noServer()
    let res: Response
    try {
      res = await fetch(`${this.baseUrl}/api/items/${id}/file`, { headers: this.headers(), signal })
    } catch (err) {
      if ((err as any)?.name === 'AbortError') throw err
      throw unreachable(err)
    }
    if (!res.ok || !res.body) throw new Error(t('{host} respondió {status}', { host: new URL(this.baseUrl || location.href).host, status: res.status }))
    const total = Number(res.headers.get('Content-Length')) || 0
    const reader = res.body.getReader()
    const parts: Uint8Array[] = []
    let done = 0
    for (;;) {
      const { value, done: end } = await reader.read()
      if (end) break
      parts.push(value)
      progress((done += value.length), total)
    }
    return new Blob(parts as BlobPart[], { type: res.headers.get('Content-Type') || 'video/mp4' })
  }
  finishUpload(id: string) {
    return this.call<{ path: string; item: Item | null }>(`/api/uploads/${encodeURIComponent(id)}/finish`, { method: 'POST' })
  }
  cancelUpload(id: string) { return this.call<{ ok: boolean }>(`/api/uploads/${encodeURIComponent(id)}`, { method: 'DELETE' }) }
  /** Deletes a file of the reading folder for good (OpenCloud keeps it in its trash a while), with its favourite and
   * its place in collections. */
  deleteItem(id: number) { return this.call<{ ok: boolean }>(`/api/items/${id}`, { method: 'DELETE' }) }

  /** Copies an item of an outside library or a catalogue into the reading folder of the cloud. */
  saveItem(id: number) { return this.call<{ path: string }>(`/api/items/${id}/save`, { method: 'POST' }) }
  /** Rebuilds a PDF with text as an EPUB, or lays a book out as a PDF, next to it (the new item comes back already listed). */
  convertToEpub(id: number) {
    return this.call<{ path: string; stats: { to: 'epub' | 'pdf'; chapters: number; pages?: number; paragraphs?: number; images?: number; title: string }; item: Item | null }>(
      `/api/items/${id}/convert`, { method: 'POST' })
  }
  /** Takes an entry kept from a catalogue off the shelf. */
}
