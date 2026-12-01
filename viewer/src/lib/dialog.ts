/**
 * The app's own questions: «¿Borrar «X»?» with its buttons, in the app's look, instead of the browser's confirm and
 * prompt (on a phone, the system's dialog headed «La página http://localhost dice:»). Shown over everything, inside
 * the app's root (`.es`, where its theme is), from any page and on every host.
 */
import { createApp } from 'vue'
import AppDialog from '../views/AppDialog.vue'

export interface Question {
  /** what is asked, short: «¿Borrar «X»?» */
  title: string
  /** what it means, when it needs saying */
  text?: string
  /** the button that does it: «Borrar», «Quitar»… */
  ok?: string
  cancel?: string
  /** it cannot be undone: the button is red */
  danger?: boolean
}

/** One of the ways a choice can go (see chooseDialog). */
export interface Choice {
  id: string
  label: string
  /** what it means, under it */
  hint?: string
  /** it cannot be undone: in red */
  danger?: boolean
}

function open(question: Question & { input?: string; choices?: Choice[] }): Promise<{ ok: boolean; value: string; choice: string }> {
  return new Promise((resolve) => {
    const host = document.createElement('div')
    ;(document.querySelector('.es') || document.body).appendChild(host)
    // a step of its own in the history (same address): the phone's back button closes it, not the page under it
    history.pushState({ esDialog: true }, '')
    const app = createApp(AppDialog, {
      ...question,
      done: (ok: boolean, value: string, choice: string) => {
        app.unmount()
        host.remove()
        // answered with its buttons: that step goes (going back already took it otherwise)
        if (history.state?.esDialog) history.back()
        resolve({ ok, value, choice })
      },
    })
    app.mount(host)
  })
}

/** Asks before doing something; true when the person said yes. */
export async function confirmDialog(question: Question & { ok: string }): Promise<boolean> {
  return (await open(question)).ok
}

/** Asks for a text (a name), starting with `value`; null when the person gave up. */
export async function promptDialog(question: Question & { ok: string; value: string }): Promise<string | null> {
  const { ok, value } = await open({ ...question, input: question.value })
  return ok ? value : null
}

/** Asks which of several ways to do something (each its own button, under the question); the id of the one chosen,
 * or null when the person gave up. */
export async function chooseDialog(question: Omit<Question, 'ok' | 'danger'> & { choices: Choice[] }): Promise<string | null> {
  const { ok, choice } = await open(question)
  return ok ? choice : null
}
