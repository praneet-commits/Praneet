import type { AdminData } from './types'

export class AdminError extends Error {
  constructor(message: string, public status = 0) { super(message) }
}
export async function admin<T = any>(path: string, body?: object): Promise<T> {
  if (__PREVIEW__) return (await import('./sample')).sample(path, body) as T
  const res = await fetch(path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const data = await res.json().catch(() => ({ error: 'The booking system is not responding. Try again in a minute.' }))
  if (!res.ok || data.error) throw new AdminError(data.error || 'That did not save. Try again.', res.status)
  return data
}
export const loadAdmin = () => admin<AdminData>('/api/admin')
/** Uploaded photos are stored under an id. Original site photos have a path. */
export const photo = (p = '') => (/^(\/|\.|data:|blob:|https?:)/.test(p) ? p : '/api/admin/photo/' + p)
