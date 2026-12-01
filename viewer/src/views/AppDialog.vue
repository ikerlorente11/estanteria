<template>
  <div class="es-dialog-back" @click.self="finish(false)">
    <div class="es-dialog" role="alertdialog" aria-modal="true" :aria-label="title || text" @keydown.esc.prevent="finish(false)">
      <h2 v-if="title" class="es-dialog-title">{{ title }}</h2>
      <p v-if="text" class="es-dialog-text">{{ text }}</p>
      <input v-if="input !== undefined" ref="field" v-model="value" class="es-dialog-input" type="text" :aria-label="title || text"
             autocapitalize="sentences" spellcheck="false" @keydown.enter.prevent="finish(true)" />
      <!-- a choice: one button for each way of doing it, with what it means under it -->
      <div v-if="choices?.length" class="es-dialog-choices">
        <button v-for="(c, i) in choices" :key="c.id" :ref="(el) => { if (i === 0) okButton = el as HTMLButtonElement | null }" class="es-dialog-choice"
                :class="{ 'es-dialog-choice-danger': c.danger }" type="button" @click="finish(true, c.id)">
          <strong>{{ c.label }}</strong><small v-if="c.hint">{{ c.hint }}</small>
        </button>
      </div>
      <div class="es-dialog-actions">
        <button class="es-btn" type="button" @click="finish(false)">{{ cancel || t('Cancelar') }}</button>
        <button v-if="!choices?.length" ref="okButton" class="es-btn" :class="danger ? 'es-btn-danger-fill' : 'es-primary'" type="button" @click="finish(true)">{{ ok }}</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Choice } from '../lib/dialog'
import { t } from '../lib/i18n'

/** The app's own question (see dialog.ts), instead of the browser's (which on a phone says «La página
 * http://localhost dice:» in the system's look). `input`: it asks for a text, starting with that one; `choices`: it
 * asks which of several ways (each its own button), instead of yes or no. */
const props = defineProps<{ title?: string; text?: string; ok?: string; cancel?: string; danger?: boolean; input?: string; choices?: Choice[]
  done: (ok: boolean, value: string, choice: string) => void }>()
const value = ref(props.input ?? '')
const field = ref<HTMLInputElement | null>(null)
/** what has the focus first: the button that does it, or the first way of a choice */
const okButton = ref<HTMLButtonElement | null>(null)
let over = false
function finish(ok: boolean, choice = '') {
  if (over) return
  over = true
  props.done(ok, value.value, choice)
}
// going back (the phone's back button) answers «no», as leaving the page does
const back = () => finish(false)
onMounted(() => {
  window.addEventListener('popstate', back)
  void nextTick(() => { if (field.value) { field.value.focus(); field.value.select() } else okButton.value?.focus() })
})
onBeforeUnmount(() => window.removeEventListener('popstate', back))
</script>
