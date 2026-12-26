import type { Catalogue } from './types'

const store = {
  get: () => { try { return JSON.parse(sessionStorage.utm || '{}') } catch { return {} } },
  set: (v: object) => { try { sessionStorage.utm = JSON.stringify(v) } catch { /* storage blocked */ } },
}
/** Campaign tags from the landing URL, kept for the visit and sent with every lead. */
export const utm: Record<string, string> = store.get()
for (const [k, v] of new URLSearchParams(location.search)) if (/^utm_\w+$/.test(k)) utm[k] = v.slice(0, 200)
store.set(utm)

export const PREVIEW_MESSAGE = 'This is a design preview, so nothing was sent. The form is ready to connect to your live site.'

export async function api<T = any>(path: string, body?: unknown): Promise<T> {
  if (__PREVIEW__) throw new Error(PREVIEW_MESSAGE)
  const res = await fetch(path, body === undefined ? {} : {
    method: 'POST',
    ...(body instanceof FormData
      ? { body }
      : { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }),
  })
  const data = await res.json().catch(() => ({ error: 'Garage Club is not responding. Try again in a minute.' }))
  if (!res.ok || data.error) throw new Error(data.error || 'That did not go through. Try again.')
  return data
}

export async function loadCatalogue(): Promise<Catalogue> {
  if (!__PREVIEW__) return api('/api/catalog')
  const { catalogue } = await import('../data/preview')
  return catalogue
}

export function track(event: string, data: Record<string, unknown> = {}) {
  if (__PREVIEW__) return
  api('/api/track', { event, data, utm }).catch(() => {})
  window.gtag?.('event', event, data)
  window.fbq?.('trackCustom', event, data)
}
