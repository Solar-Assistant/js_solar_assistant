import { afterEach, expect, test, vi } from 'vitest'
import '../src/sa-sign-in-set-password.js'
import { stubFetch } from './helpers.js'

afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = '' })

async function submit(mode) {
  const calls = stubFetch([['PUT', /\/password\//, { body: { token: 't', expires_at: new Date(Date.now() + 3600_000).toISOString() } }]])
  vi.stubGlobal('location', { href: '' })
  document.body.innerHTML = `<sa-sign-in-set-password organization-id="222" token="abc" mode="${mode}"></sa-sign-in-set-password>`
  const form = document.body.firstElementChild.shadowRoot.querySelector('form')
  form.password.value = form.confirm.value = 'Secret-123'
  if (form.accepted_terms) form.accepted_terms.checked = true
  form.dispatchEvent(new Event('submit', { cancelable: true }))
  await vi.waitFor(() => expect(calls).toHaveLength(1))
  return { form, request: JSON.parse(calls[0].body) }
}

test('an invited user accepts the terms when setting a password', async () => {
  const { form, request } = await submit('set')
  expect(form.accepted_terms.required).toBe(true)
  expect(form.querySelector('a[href="/terms"]')).not.toBeNull()
  expect(request).toEqual({ password: 'Secret-123', accepted_terms: true, organization_id: 222 })
})

test('a password reset asks for no terms', async () => {
  const { form, request } = await submit('reset')
  expect(form.accepted_terms).toBeUndefined()
  expect(request).toEqual({ password: 'Secret-123', organization_id: 222 })
})
