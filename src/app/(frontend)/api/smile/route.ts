import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'
import type { CareFile, Provider, Visit } from '@/payload-types'
import type { Where } from 'payload'

const privateHeaders = { 'Cache-Control': 'private, no-store' }
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: privateHeaders })
const fail = (error: string, status = 400) => json({ error }, status)
const context = { smile: true }
const fifo = ['createdAt', 'id']
const short = (input: unknown, n = 180) => typeof input === 'string' ? input.trim().slice(0, n) : ''
const idOf = <T extends string | number>(value: T | { id: T }) => typeof value === 'object' ? value.id : value
const providerView = ({ id, name, specialty, qualifications, facility, status, verified, rating, minutes, bio, image, demo }: Provider) => ({
  id, name, specialty, qualifications, facility: typeof facility === 'object' ? facility : null, status, verified, rating, minutes, bio, image: typeof image === 'object' ? image?.url : null, demo,
})
const fileView = ({ id, title, createdAt, sharedWith }: CareFile) => ({ id, title, createdAt, sharedWith: (sharedWith ?? []).map(idOf) })
const active: Where = { status: { in: ['Waiting', 'In consultation'] } }

export async function GET() {
  try {
    const payload = await getPayloadClient()
    const user = await appAuth.current()
    const access = { overrideAccess: false as const, user: user ?? undefined, context }
    const [directory, facilities] = await Promise.all([
      payload.find({ ...access, collection: 'providers', where: { verified: { equals: true } }, limit: 100, depth: 1 }),
      payload.find({ ...access, collection: 'facilities', limit: 100, depth: 0 }),
    ])
    const countQueue = async (provider: Provider['id'], visit?: Visit) => {
      const where: Where = { and: [{ provider: { equals: provider } }, active] }
      if (visit) where.and?.push({ or: [
        { status: { equals: 'In consultation' } },
        { createdAt: { less_than: visit.createdAt } },
        { and: [{ createdAt: { equals: visit.createdAt } }, { id: { less_than: visit.id } }] },
      ] })
      return (await payload.count({ ...access, context: { ...context, smileMetrics: true }, collection: 'visits', where })).totalDocs
    }
    const providers = await Promise.all(directory.docs.map(async (provider) => ({
      ...providerView(provider), wait: (await countQueue(provider.id)) * (provider.minutes ?? 15),
    })))
    if (!user) return json({ providers, facilities: facilities.docs, user: null, visits: [], files: [], profile: null })
    const [visits, files, profile] = await Promise.all([
      payload.find({ ...access, collection: 'visits', sort: fifo, limit: 100, depth: 0 }),
      payload.find({ ...access, collection: 'care-files', where: { kind: { equals: 'medical' } }, sort: '-createdAt', limit: 100, depth: 0 }),
      user.role === 'doctor' ? payload.find({ ...access, collection: 'providers', where: { owner: { equals: user.id } }, limit: 1, depth: 1 }) : null,
    ])
    const visitViews = await Promise.all(visits.docs.map(async (visit) => ({
      ...visit,
      ahead: user.role === 'patient' && visit.status === 'Waiting' ? await countQueue(idOf(visit.provider), visit) : 0,
      sharedFiles: user.role === 'doctor' ? files.docs.filter(file => idOf(file.owner) === idOf(visit.patient)).map(fileView) : [],
    })))
    return json({ providers, facilities: facilities.docs, user: { name: user.name, role: user.role, workspaceId: user.workspaceId }, visits: visitViews, files: user.role === 'patient' ? files.docs.map(fileView) : [], profile: profile?.docs[0] ? providerView(profile.docs[0]) : null })
  } catch {
    return fail('Smile could not load the live directory. Please try again.', 503)
  }
}

export async function POST(request: Request) {
  try {
    const site = request.headers.get('sec-fetch-site')
    if (site && !['same-origin', 'none'].includes(site)) return fail('Request not allowed.', 403)
    if (Number(request.headers.get('content-length')) > 6_500_000) return fail('Please choose a file under 5 MB.', 413)
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) return fail('Invalid form submission.', 415)
    const form = await request.formData()
    const value = (key: string, n?: number) => short(form.get(key), n)
    const action = value('action')
    const payload = await getPayloadClient()
    if (action === 'logout') { await appAuth.logout(); return json({ ok: true }) }
    if (action === 'login' || action === 'signup') {
      const email = value('email', 254).toLowerCase()
      const role = value('role')
      const password = form.get('password')
      if ((role !== 'patient' && role !== 'doctor') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 8 || password.length > 128) return fail('Enter a valid email and a password of 8–128 characters.')
      if (action === 'signup') {
        const name = value('name')
        if (!name) return fail('Enter your name.')
        await payload.create({ collection: 'users', overrideAccess: false, context, data: { email, password, name, role } })
      }
      try {
        return await appAuth.login(email, password, role) ? json({ ok: true }) : fail('Use the sign-in page for your account type.', 401)
      } catch { return fail('We could not sign you in. Check your credentials.', 401) }
    }
    const user = await appAuth.current()
    if (!user) return fail('Sign in to continue.', 401)
    const access = { overrideAccess: false as const, user, context }
    const selectId = (key: string) => {
      const raw = value(key)
      return /^[\w-]{1,80}$/.test(raw) ? raw as unknown as Provider['id'] : null
    }
    const upload = async (kind: 'medical' | 'certificate') => {
      const file = form.get('file')
      if (!(file instanceof File) || !file.size || file.size > 5_000_000) return null
      const data = Buffer.from(await file.arrayBuffer())
      const mime = data.subarray(0, 5).toString() === '%PDF-' ? 'application/pdf' : data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? 'image/png' : data.subarray(0, 3).equals(Buffer.from([255,216,255])) ? 'image/jpeg' : null
      if (!mime || file.type !== mime) return null
      const ext = mime.split('/')[1]
      return payload.create({ ...access, collection: 'care-files', data: { title: value('title') || file.name.slice(0, 180), owner: user.id, kind }, file: { data, mimetype: mime, size: data.length, name: `smile-${crypto.randomUUID()}.${ext}` } })
    }
    if (action === 'onboard' && user.role === 'doctor') {
      const [existing, facility] = await Promise.all([
        payload.find({ ...access, collection: 'providers', where: { owner: { equals: user.id } }, limit: 1 }),
        payload.find({ ...access, collection: 'facilities', where: { id: { equals: selectId('facility') } }, limit: 1 }),
      ])
      if (existing.totalDocs) return fail('Your application is already on file.', 409)
      const specialty = value('specialty') as Provider['specialty']
      if (!facility.docs[0] || !['General Medicine','Cardiology','Dermatology','Pediatrics','Orthopedics','Dentistry'].includes(specialty) || !value('qualifications')) return fail('Choose a facility and specialty, and enter your qualifications.')
      const certificate = await upload('certificate')
      if (!certificate) return fail('Upload a PDF, PNG or JPEG certificate under 5 MB.')
      await payload.create({ ...access, collection: 'providers', data: { owner: user.id, facility: facility.docs[0].id, certificate: certificate.id, name: user.name, specialty, qualifications: value('qualifications'), bio: value('bio', 6000), status: 'On Leave' } })
      return json({ ok: true })
    }
    if (action === 'availability' && user.role === 'doctor') {
      const status = value('status') as Provider['status']
      const { docs } = await payload.find({ ...access, collection: 'providers', where: { owner: { equals: user.id } }, limit: 1 })
      if (!docs[0]?.verified || !['Available','Busy','On Leave'].includes(status)) return fail('An approved profile and valid status are required.')
      await payload.update({ ...access, collection: 'providers', id: docs[0].id, data: { status } })
      return json({ ok: true })
    }
    if (action === 'upload' && user.role === 'patient') {
      return (await upload('medical')) ? json({ ok: true }) : fail('Upload a PDF, PNG or JPEG under 5 MB.')
    }
    if (action === 'share' && user.role === 'patient') {
      const file = await payload.findByID({ ...access, collection: 'care-files', id: selectId('fileId') ?? '-1', depth: 0 })
      if (file.kind !== 'medical' || String(idOf(file.owner)) !== String(user.id)) return fail('Document not found.', 404)
      const provider = await payload.findByID({ ...access, collection: 'providers', id: selectId('provider') ?? '-1', depth: 0 })
      if (!provider.verified || provider.demo || !provider.owner) return fail('Choose a verified doctor.')
      const doctor = idOf(provider.owner)
      const sharedWith = (file.sharedWith ?? []).map(idOf).filter(id => id !== doctor)
      if (value('grant') === 'yes') sharedWith.push(doctor)
      await payload.update({ ...access, collection: 'care-files', id: file.id, data: { sharedWith } })
      return json({ ok: true })
    }
    if (action === 'book' && user.role === 'patient') {
      const providerId = selectId('provider')
      const dob = value('dob')
      const date = Date.parse(dob)
      const weight = value('weight') ? Number(value('weight')) : undefined
      const height = value('height') ? Number(value('height')) : undefined
      const blood = value('blood')
      if (!providerId || !value('name') || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || !Number.isFinite(date) || new Date(date).toISOString().slice(0, 10) !== dob || date > Date.now() || date < Date.UTC(1900, 0, 1) || value('consent') !== 'on' || (weight !== undefined && !(weight >= 0.3 && weight <= 600)) || (height !== undefined && !(height >= 20 && height <= 280)) || !['','A+','A−','B+','B−','AB+','AB−','O+','O−','Unknown'].includes(blood)) return fail('Check your details and confirm consent.')
      const provider = await payload.findByID({ ...access, collection: 'providers', id: providerId, depth: 0 })
      if (!provider.verified || !provider.owner || provider.demo || provider.status === 'On Leave') return fail('This doctor is not accepting appointments.', 409)
      const visit = await payload.create({ ...access, collection: 'visits', data: { provider: provider.id, patient: user.id, clinician: idOf(provider.owner), token: 'pending', status: 'Waiting', name: value('name'), dob, weight, height, blood, address: value('address'), history: value('history', 6000) } })
      return json({ ok: true, id: visit.id })
    }
    if (action === 'call' && user.role === 'doctor') {
      const { docs } = await payload.find({ ...access, collection: 'visits', where: { and: [{ clinician: { equals: user.id } }, { status: { equals: 'Waiting' } }] }, sort: fifo, limit: 1, depth: 0 })
      if (!docs[0]?.reviewed || String(docs[0].id) !== String(selectId('id'))) return fail('Review the first patient in the queue before calling them.', 409)
      const { docs: doctor } = await payload.find({ ...access, collection: 'providers', where: { owner: { equals: user.id } }, limit: 1, depth: 0 })
      if (!doctor[0]?.verified || doctor[0].status === 'On Leave') return fail('Set your availability before calling a patient.', 409)
      const changed = await payload.update({ ...access, collection: 'visits', where: { and: [{ id: { equals: docs[0].id } }, { status: { equals: 'Waiting' } }] }, data: { status: 'In consultation' } })
      return changed.docs.length ? json({ ok: true, id: docs[0].id }) : fail('This token has already changed. Refresh your queue.', 409)
    }
    if (['review', 'complete', 'cancel'].includes(action)) {
      const id = selectId('id')
      if (id === null) return fail('Visit not found.', 404)
      const visit = await payload.findByID({ ...access, collection: 'visits', id: id as Visit['id'], depth: 0 })
      if (action === 'cancel' && user.role === 'patient' && idOf(visit.patient) === user.id && visit.status === 'Waiting') {
        const changed = await payload.update({ ...access, collection: 'visits', where: { and: [{ id: { equals: id } }, { status: { equals: 'Waiting' } }] }, data: { status: 'Cancelled' } })
        return changed.docs.length ? json({ ok: true }) : fail('This visit is no longer waiting.', 409)
      }
      if (user.role !== 'doctor' || idOf(visit.clinician) !== user.id) return fail('This visit is not assigned to you.', 403)
      if (action === 'review' && visit.status === 'Waiting') {
        await payload.update({ ...access, collection: 'visits', id: visit.id, data: { reviewed: true } })
        return json({ ok: true })
      }
      if (action === 'complete' && visit.status === 'In consultation' && value('summary', 6000)) {
        const data = { status: 'Completed' as const, summary: value('summary', 6000), diagnosis: value('diagnosis', 6000), prescription: value('prescription', 6000), tests: value('tests', 6000), transcript: value('transcript', 6000) }
        const changed = await payload.update({ ...access, collection: 'visits', where: { and: [{ id: { equals: id } }, { status: { equals: 'In consultation' } }] }, data })
        return changed.docs.length ? json({ ok: true }) : fail('This consultation has already changed.', 409)
      }
    }
    return fail('This action is not available for the current visit or account.', 409)
  } catch {
    return fail('We couldn’t save that change. Check your details or refresh to see whether it already went through.', 409)
  }
}
