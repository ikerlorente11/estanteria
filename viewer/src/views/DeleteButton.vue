<template>
  <div v-if="here.length || there.length" class="es-filebtn es-delete">
    <!-- one button: what it deletes is asked in the dialog (this device, or everywhere, when it is in both) -->
    <button class="es-btn es-btn-danger" :disabled="working" @click.stop="remove">
      <span v-if="working" class="es-spin"></span><i v-else class="es-i es-i-delete" aria-hidden="true"></i> {{ label || t('Borrar') }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Item } from '../lib/api'
import { forgetCatalogItems } from '../lib/catalogdownloads'
import { chooseDialog, confirmDialog } from '../lib/dialog'
import { collectionsOf, setInCollection } from '../lib/collections'
import { type Favorite, setFavorite } from '../lib/favorites'
import { plural, t } from '../lib/i18n'
import { deviceCopyOf } from '../lib/devicecopies'
import { DOWNLOADS_ROOT, isLocal, LOOSE_ROOT } from '../lib/local'
import { serverLabel, useStore } from '../lib/store'
import { keeperOf } from '../lib/keeper'
import { serverCopyOf } from '../lib/uploads'

/** Deleting things of the shelf (an item, or every number of a series): off this device (a file downloaded or put
 * here, or the copy kept to read offline), or for good from everywhere (the server's file, which OpenCloud keeps in
 * its trash a while, and this device's). The files of a folder of one's own on this device are not deleted from the
 * disk here (they are one's own); an outside library's or a folder of images is not deleted from the server here. */
const props = defineProps<{
  items: Item[]
  what: string
  label?: string
  /** what marks the whole of it (a series' favourite), unmarked too when it is deleted from everywhere */
  marked?: { key: string; value: Favorite }
}>()
const emit = defineEmits<{ removed: [] }>()
const store = useStore()
const working = ref(false)
const many = computed(() => props.items.length > 1)

/** what this device has of each that can go: a file downloaded or put here, the offline copy, or (for the server's
 * item) the file of this device it went up from */
const canHere = (item: Item) => (isLocal(item.id)
  ? item.source_id === -LOOSE_ROOT || item.source_id === -DOWNLOADS_ROOT
  : store.offline?.status(item.id) === 'done' || deviceCopyOf(store.shelf, item.id) !== undefined)
const here = computed(() => props.items.filter(canHere))
/** the server's file of each: itself (one of the reading folder), or the copy a file of this device has there */
const there = ref<Item[]>([])
async function findServer() {
  there.value = []
  if (!store.state.server || store.api.standalone) return
  const found = new Map<number, Item>()
  for (const item of props.items) {
    if (!isLocal(item.id)) {
      if (item.source_id === null && item.format !== 'folder') found.set(item.id, item)
      continue
    }
    const copy = await serverCopyOf(store, item).catch(() => null)
    if (copy && copy.format !== 'folder') found.set(copy.id, copy)
  }
  there.value = [...found.values()]
}
watch(() => [props.items.map((i) => i.id).join(','), store.state.server], findServer, { immediate: true })

async function removeLocalCopies(items: Item[]) {
  for (const item of items) {
    if (isLocal(item.id)) {
      // one just downloaded, still on its way up: it does not go (it was the only copy)
      keeperOf(store)?.discard?.(item.id)
      await store.shelf?.removeFile(item.id)
      forgetCatalogItems([item.id])
    } else {
      const copy = deviceCopyOf(store.shelf, item.id)
      if (copy !== undefined) {
        await store.shelf?.removeFile(copy)
        forgetCatalogItems([copy])
      }
      if (copy === undefined || store.offline?.status(item.id) === 'done') await store.offline?.remove(item.id)
    }
  }
}

/** One «Borrar»: what goes is asked. In both places, which one (only from here, or from everywhere); only here, it is
 * said that it goes for good when it is the only copy; only on the server, that it goes from there. */
async function remove() {
  const server = serverLabel(store)
  const title = t('¿Borrar «{title}»?', { title: props.what })
  if (here.value.length && there.value.length) {
    const how = await chooseDialog({ title, text: t('Está en este dispositivo y en {server}.', { server }), choices: [
      { id: 'here', label: t('Solo de este dispositivo'),
        hint: many.value ? plural(here.value.length, 'Se quita {n} copia de aquí; sigue en {server}.', 'Se quitan {n} copias de aquí; siguen en {server}.', { server })
          : t('Sigue en {server}: puedes volver a descargarlo cuando quieras.', { server }) },
      { id: 'all', label: t('De todos lados'), danger: true,
        hint: many.value ? t('Se borran sus {n} números de {server} (quedan unos días en su papelera), de este dispositivo y de tus colecciones y favoritos.', { n: there.value.length, server })
          : t('Se borra de {server} (queda unos días en su papelera), de este dispositivo y de tus colecciones y favoritos.', { server }) },
    ] })
    if (how === 'here') await removeHere()
    else if (how === 'all') await removeEverywhere()
    return
  }
  if (there.value.length) {
    const sure = await confirmDialog({ title, ok: t('Borrar'), danger: true,
      text: many.value ? t('Se borran sus {n} números de {server} (quedan unos días en su papelera) y de tus colecciones y favoritos.', { n: there.value.length, server })
        : t('Se borra de {server} (queda unos días en su papelera) y de tus colecciones y favoritos.', { server }) })
    if (sure) await removeEverywhere()
    return
  }
  // only here: for good when nothing else has it (a file of this device), else just this copy
  const onlyCopy = here.value.every((i) => isLocal(i.id))
  const sure = await confirmDialog({ title, ok: t('Borrar'), danger: onlyCopy,
    text: onlyCopy ? (many.value ? t('Solo están en este dispositivo, así que se borran para siempre.') : t('Solo está en este dispositivo, así que se borra para siempre.'))
      : t('Se quita de este dispositivo.') })
  if (sure) await removeHere()
}

async function removeHere() {
  working.value = true
  try {
    const leaving = props.items.some(isLocalItem)
    await removeLocalCopies(here.value)
    store.notify(there.value.length || many.value ? t('Quitado de este dispositivo.') : t('«{title}» borrado.', { title: props.what }))
    await store.refresh()
    if (leaving) emit('removed')
  } catch (err: any) { store.notify(err?.message || String(err), true) }
  working.value = false
}
const isLocalItem = (item: Item) => isLocal(item.id) && canHere(item)

async function removeEverywhere() {
  if (!there.value.length) return
  working.value = true
  let failed = 0
  try {
    for (const item of there.value) {
      try { await store.api.deleteItem(item.id) } catch (_) { failed++ }
    }
    await removeLocalCopies(here.value).catch(() => {})
    forgetCatalogItems(there.value.map((i) => i.id))
    if (failed) store.notify(t('{n} no se pudieron borrar de {server}.', { n: failed, server: serverLabel(store) }), true)
    else {
      const marked = props.marked
      if (marked) {
        setFavorite(marked.key, null)
        for (const id of collectionsOf(marked.key)) setInCollection(id, marked, false)
      }
      store.notify(t('«{title}» borrado.', { title: props.what }))
    }
    await store.refresh()
    emit('removed')
  } catch (err: any) { store.notify(err?.message || String(err), true) }
  working.value = false
}

</script>
