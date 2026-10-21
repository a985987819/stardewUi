import '@testing-library/jest-dom/vitest'
import { fireEvent, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Dialog from './Dialog'

const HOST_ID = 'star-dialog-confirm-root'

/**
 * Scoped to the confirm host on purpose: `confirm` mounts into its own React
 * root on `document.body`, so `screen` would also see every dialog the rest of
 * the suite left mounted and report "found multiple".
 */
const scope = () => {
  const node = document.getElementById(HOST_ID)
  if (!node) throw new Error('confirm host is not mounted')
  return within(node)
}

/**
 * Opens a confirmation and returns the pending answer.
 *
 * Wrapped in an object on purpose: an `async` function returning a promise
 * chains onto it, so `return answer` would make this helper wait for the very
 * promise the test is about to resolve by clicking — a deadlock that reads like
 * a timeout.
 */
const openConfirm = async (options: Parameters<typeof Dialog.confirm>[0]) => {
  const answer = Dialog.confirm(options)

  // A fixed wait rather than `waitFor`: the dialog keeps rescheduling its own
  // motion state, and `waitFor` runs inside act() — which then waits for those
  // timers instead of returning. Half a second covers the entrance animation.
  await new Promise((resolve) => setTimeout(resolve, 500))

  return { answer }
}

/**
 * `confirm()` is the promisified form of the declarative dialog: the point is
 * to stop every "delete this row" handler from carrying a `useState`, two
 * callbacks, and a place to park the pending row.
 *
 * This file runs on real timers. The dialog's portal only mounts a frame after
 * it opens, and the shared Dialog suite fakes `requestAnimationFrame`, which
 * leaves its own root permanently between commits.
 */
describe('Dialog.confirm', () => {
  afterEach(async () => {
    // The host removes itself after the exit animation. Wait for that (so React
    // can unmount the portal), then drop anything still attached.
    await new Promise((resolve) => setTimeout(resolve, 500))
    document.querySelectorAll(`#${HOST_ID}`).forEach((node) => node.remove())
  })

  it('resolves true when the confirm action is pressed', async () => {
    const { answer } = await openConfirm({ title: '出售作物', content: '确定出售 12 个草莓？' })

    fireEvent.click(scope().getByRole('button', { name: '确认' }))

    await expect(answer).resolves.toBe(true)
  })

  it('resolves false when the cancel action is pressed', async () => {
    const { answer } = await openConfirm({ title: '出售作物', content: '确定出售 12 个草莓？' })

    fireEvent.click(scope().getByRole('button', { name: '取消' }))

    await expect(answer).resolves.toBe(false)
  })

  it('treats Escape as a dismissal, not an answer', async () => {
    const { answer } = await openConfirm({ title: '出售作物', content: '确定？' })

    fireEvent.keyDown(window, { key: 'Escape' })

    await expect(answer).resolves.toBe(false)
  })

  it('accepts its own labels and never types the message out', async () => {
    const { answer } = await openConfirm({
      title: 'Sell',
      content: 'Sell 12 strawberries?',
      confirmLabel: 'Ship it',
      cancelLabel: 'Keep',
    })

    // A confirmation is read, not performed: waiting for a typewriter before
    // the buttons appear would put the answer behind an animation.
    expect(scope().getByRole('button', { name: 'Ship it' })).toBeInTheDocument()
    expect(scope().getByText('Sell 12 strawberries?')).toBeInTheDocument()

    fireEvent.click(scope().getByRole('button', { name: 'Keep' }))
    await expect(answer).resolves.toBe(false)
  })

  it('takes its labels from the document language', async () => {
    // The confirm tree cannot see an I18nProvider — context does not cross
    // roots. `documentElement.lang` is what the provider writes, and the one
    // signal that still reaches this tree.
    const previous = document.documentElement.lang
    document.documentElement.lang = 'en'

    try {
      const { answer } = await openConfirm({ title: 'Sell', content: 'Sell it?' })

      expect(scope().getByRole('button', { name: 'Confirm' })).toBeInTheDocument()

      fireEvent.click(scope().getByRole('button', { name: 'Cancel' }))
      await expect(answer).resolves.toBe(false)
    } finally {
      document.documentElement.lang = previous
    }
  })

  it('resolves once even if both a button and the mask are used', async () => {
    const { answer } = await openConfirm({ title: '出售', content: '确定？' })

    fireEvent.click(scope().getByRole('button', { name: '确认' }))
    // A second dismissal path must not flip the already-settled answer.
    fireEvent.keyDown(window, { key: 'Escape' })

    await expect(answer).resolves.toBe(true)
  })

  it('removes its host node after the exit animation', async () => {
    const { answer } = await openConfirm({ title: '出售', content: '确定？' })

    fireEvent.click(scope().getByRole('button', { name: '确认' }))
    await answer

    await waitFor(
      () => {
        expect(document.getElementById(HOST_ID)).toBeNull()
      },
      { timeout: 3000 },
    )
  })

  it('returns false instead of throwing when there is no DOM', async () => {
    // Guards the SSR path: `confirm` cannot mount a portal on the server, and
    // an unhandled rejection there would take down the render.
    const originalDocument = globalThis.document
    // @ts-expect-error -- deliberately simulating the server, where it is absent.
    delete globalThis.document

    try {
      await expect(Dialog.confirm({ content: '确定？' })).resolves.toBe(false)
    } finally {
      globalThis.document = originalDocument
    }
  })
})
