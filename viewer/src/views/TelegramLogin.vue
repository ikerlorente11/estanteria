<template>
  <div class="es-form es-tg-login">
    <p class="es-muted es-small">{{ again ? t('Entra otra vez en «{name}» en este dispositivo.', { name: again }) : t(LIBRARY_TYPES.telegram.hint) }}</p>

    <!-- on a phone, the phone first: Telegram sends the code to its app on this same phone, while the QR has to be
         scanned from another device (Telegram does not take a QR's link opened on the phone itself) -->
    <div v-if="!running" class="es-form-actions">
      <button v-if="onPhone" class="es-btn es-primary" type="button" @click="start('phone')">{{ t('Entrar con el teléfono') }}</button>
      <button class="es-btn" :class="{ 'es-primary': !onPhone }" type="button" @click="start('qr')">{{ t('Entrar con QR') }}</button>
      <button v-if="!onPhone" class="es-btn" type="button" @click="start('phone')">{{ t('Entrar con el teléfono') }}</button>
      <button class="es-btn" type="button" @click="emit('cancel')">{{ t('Cancelar') }}</button>
    </div>
    <p v-if="!running && onPhone" class="es-muted es-small">{{ t('Con el teléfono, Telegram te manda un código a su app, también a la de este móvil. El QR es para escanearlo con Telegram desde otro dispositivo.') }}</p>

    <template v-else>
      <!-- the QR: scanned with Telegram on the phone (it renews itself while it waits) -->
      <template v-if="qr && !asking">
        <img class="es-tg-qr" :src="qr" :alt="t('Código QR para entrar en Telegram')" />
        <ol class="es-small es-tg-steps">
          <li>{{ t('Abre Telegram en el móvil.') }}</li>
          <li>{{ t('Ve a Ajustes › Dispositivos › Escanear QR.') }}</li>
          <li>{{ t('Apunta la cámara a este código.') }}</li>
        </ol>
        <p v-if="onPhone" class="es-muted es-small">{{ t('Se escanea desde otro dispositivo: si Telegram está en este móvil, cancela y entra con el teléfono.') }}</p>
      </template>
      <p v-else-if="!asking" class="es-muted"><span class="es-spin"></span> {{ t('Hablando con Telegram…') }}</p>

      <!-- a step of the phone, or the two-step password -->
      <form v-if="asking" class="es-tg-ask" @submit.prevent="answer">
        <label>{{ asking.label }}
          <input ref="field" v-model="reply" :type="asking.type" :inputmode="asking.inputmode" :autocomplete="asking.autocomplete"
                 :placeholder="asking.placeholder" required autocapitalize="none" spellcheck="false" />
        </label>
        <p v-if="asking.note" class="es-muted es-small">{{ asking.note }}</p>
        <div class="es-form-actions">
          <button class="es-btn es-primary" type="submit">{{ t('Seguir') }}</button>
          <!-- the chat where Telegram sends its codes («Telegram», 777000), in its app on this phone -->
          <a v-if="asking.inApp" class="es-btn" :href="CODES_CHAT">{{ t('Abrir Telegram') }}</a>
        </div>
      </form>

      <p v-if="problem" class="es-source-bad">{{ problem }}</p>
      <div class="es-form-actions"><button class="es-btn" type="button" @click="stop">{{ t('Cancelar') }}</button></div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { isCancelled } from '../lib/catalogdownloads'
import { t } from '../lib/i18n'
import { LIBRARY_TYPES } from '../lib/libraries'
import { useStore } from '../lib/store'
import { telegramError, type TelegramAccount, type TelegramLink } from '../lib/telegram'
import qrcode from '../vendor/qrcode/qrcode.js'

/** Signing in to Telegram, with a QR or with the phone (and the two-step password, when the account has one).
 * `link`: the library's (a new one, or one whose session this device lost: `again`, its name). */
const props = defineProps<{ link: TelegramLink; again?: string }>()
const emit = defineEmits<{ (e: 'done', account: TelegramAccount): void; (e: 'cancel'): void }>()

interface Ask { label: string; type: string; inputmode?: 'tel' | 'numeric' | 'text'; autocomplete: string; placeholder?: string; note?: string
  /** the code Telegram sent to its app: a button to go and see it there (on a phone, the app is on it too) */
  inApp?: boolean }

const store = useStore()
/** the Android app: Telegram is usually on this same phone */
const onPhone = store.platform === 'android'
/** the chat «Telegram» (its service notifications), where the login codes arrive */
const CODES_CHAT = 'tg://openmessage?user_id=777000'

const running = ref(false)
const qr = ref('')
const problem = ref('')
const asking = shallowRef<Ask | null>(null)
const reply = ref('')
const field = ref<HTMLInputElement | null>(null)
let waiting: { resolve: (v: string) => void; reject: (e: unknown) => void } | null = null
let stopper: AbortController | null = null

/** asks the person one thing; the answer comes back when they press «Seguir» */
function ask(what: Ask): Promise<string> {
  asking.value = what
  reply.value = ''
  void nextTick(() => field.value?.focus())
  return new Promise((resolve, reject) => { waiting = { resolve, reject } })
}
function answer() {
  const value = reply.value.trim()
  if (!value || !waiting) return
  problem.value = ''
  asking.value = null
  const w = waiting
  waiting = null
  w.resolve(value)
}

function drawQr(link: string) {
  const code = qrcode(0, 'M')
  code.addData(link)
  code.make()
  qr.value = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(code.createSvgTag({ cellSize: 4, margin: 3, scalable: true }))}`
}

async function start(how: 'qr' | 'phone') {
  running.value = true
  problem.value = ''
  qr.value = ''
  stopper = new AbortController()
  const signal = stopper.signal
  try {
    const account = await props.link.login(how, {
      signal,
      qr: drawQr,
      phone: () => ask({ label: t('Tu número de teléfono'), type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholder: '+34 600 000 000',
                         note: t('Con el prefijo del país.') }),
      code: (inApp) => ask({ label: t('El código de Telegram'), type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', inApp: inApp && onPhone,
                             note: !inApp ? t('Telegram te lo ha mandado por SMS.')
                               : onPhone ? t('Telegram te lo ha mandado como mensaje a su app, también a la de este móvil: ábrela, copia el código y vuelve aquí.')
                               : t('Telegram te lo ha mandado como mensaje a su app, donde tengas la sesión abierta.') }),
      password: (hint) => ask({ label: t('Tu contraseña de verificación en dos pasos'), type: 'password', autocomplete: 'current-password',
                                note: hint ? t('Pista: {hint}', { hint }) : undefined }),
      error: (message) => { problem.value = message },
    })
    emit('done', account)
  } catch (err) {
    if (!isCancelled(err) && !signal.aborted) problem.value = telegramError(err)
  } finally {
    running.value = false
    asking.value = null
    qr.value = ''
  }
}

/** back from Telegram with the code copied: it is put in by itself (the app reads only the code in what was copied;
 * else, the browser where it lets the page; else it is pasted by hand) */
async function copiedCode(): Promise<string> {
  if (store.native?.copiedCode) return store.native.copiedCode()
  try { return (await navigator.clipboard?.readText?.())?.match(/(?<!\d)(\d{5,6})(?!\d)/)?.[1] || '' } catch (_) { return '' }
}
async function pasteCode() {
  if (document.visibilityState !== 'visible' || !asking.value?.inApp || reply.value) return
  // the app has to be in front again before the system lets it read what was copied: asked a few times
  for (const wait of [0, 400, 1200]) {
    if (wait) await new Promise((r) => setTimeout(r, wait))
    const code = await copiedCode()
    if (!asking.value?.inApp || reply.value) return
    if (code) { reply.value = code; return }
  }
}
onMounted(() => document.addEventListener('visibilitychange', pasteCode))
onBeforeUnmount(() => document.removeEventListener('visibilitychange', pasteCode))

function stop() {
  stopper?.abort()
  const w = waiting
  waiting = null
  w?.reject(Object.assign(new Error('cancelled'), { cancelled: true }))
  running.value = false
}
onBeforeUnmount(stop)
</script>
