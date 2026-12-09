import { afterEach, expect, test, vi } from 'vitest'
import '../src/sa-sign-in-confirm.js'
import { stubFetch } from './helpers.js'

afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = '' })

test('confirming an email names the organization, which the API requires', async () => {
  const calls = stubFetch([['POST', /\/user\/confirm$/, { body: {} }]])
  document.body.innerHTML = '<sa-sign-in-confirm organization-id="222" token="abc"></sa-sign-in-confirm>'
  await vi.waitFor(() => expect(calls).toHaveLength(1))
  expect(JSON.parse(calls[0].body)).toEqual({ token: 'abc', organization_id: 222 })
})
