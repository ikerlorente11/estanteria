<template>
  <div v-if="items.length && !uploads.run" class="es-upload-offer" role="status">
    <i class="es-i es-i-cloud" aria-hidden="true"></i>
    <span>{{ items.length === 1 ? t('¿Subir «{title}» a {server}?', { title: items[0].title, server: serverLabel(store) })
      : plural(items.length, '¿Subir {n} archivo a {server}?', '¿Subir los {n} archivos a {server}?', { server: serverLabel(store) }) }}
      <small>{{ t('Así lo tienes en tu biblioteca en todos tus dispositivos.') }}</small></span>
    <span class="es-upload-offer-actions">
      <button class="es-btn es-small es-primary" @click="acceptUpload(store)">{{ t('Subir') }}</button>
      <button class="es-btn es-small" :title="t('Se queda solo en este dispositivo')" @click="declineUpload()">{{ t('No') }}</button>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { plural, t } from '../lib/i18n'
import { serverLabel, useStore } from '../lib/store'
import { acceptUpload, declineUpload, uploadOffer, uploads } from '../lib/uploads'

/** «¿Subir «X» a tu servidor?»: a file opened from another app («Abrir con») stays on this device; with a server
 * connected it is asked once whether it goes up too (see offerUpload). Shown over any page, the readers too. */
const store = useStore()
const items = computed(() => uploadOffer.items)
</script>
