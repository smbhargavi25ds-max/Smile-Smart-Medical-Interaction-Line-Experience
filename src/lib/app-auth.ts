import 'server-only'
import { cookies } from 'next/headers'
import { getPayloadClient } from './payload'

export function createAppAuth(collection: 'users') {
  return {
    async current() {
      const token = (await cookies()).get('app-session')?.value
      if (!token) return null
      const payload = await getPayloadClient()
      const { user } = await payload.auth({ headers: new Headers({ Authorization: `JWT ${token}` }) })
      return user?.collection === collection ? user : null
    },
    async login(email: string, password: string, role: 'patient' | 'doctor') {
      const payload = await getPayloadClient()
      const { user, token } = await payload.login({ collection, data: { email, password }, overrideAccess: false })
      if (!token || user.role !== role) return false
      ;(await cookies()).set('app-session', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 14400 })
      return true
    },
    async logout() { (await cookies()).delete('app-session') },
  }
}
export const appAuth = createAppAuth('users')
