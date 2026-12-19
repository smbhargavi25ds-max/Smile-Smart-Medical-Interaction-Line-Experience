import { randomInt, randomUUID } from 'node:crypto'
import type { Access, CollectionConfig, Field } from 'payload'
import { APIError } from 'payload'

const admin: Access = ({ req }) => req.user?.collection === 'admins'
const denied = () => false
const own = (field: string): Access => ({ req }) => req.user?.collection === 'users' ? { [field]: { equals: req.user.id } } : false
const managedField = { create: ({ req }: Parameters<Access>[0]) => req.user?.collection === 'admins', update: ({ req }: Parameters<Access>[0]) => req.user?.collection === 'admins' }
const trusted: Access = ({ req }) => req.context?.smile === true
export const specialties = ['General Medicine', 'Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Dentistry']
const status = ['Available', 'Busy', 'On Leave']
const txt = (name: string, required = false): Field => ({ name, type: 'text', required, maxLength: 180 })
const notes = (name: string): Field => ({ name, type: 'textarea', maxLength: 6000 })

export const Users: CollectionConfig = {
  slug: 'users', auth: { tokenExpiration: 14400 },
  admin: { useAsTitle: 'name' },
  access: { admin: denied, create: trusted, read: ({ req }) => req.user?.collection === 'admins' ? true : own('id')({ req }), update: admin, delete: denied },
  hooks: { beforeValidate: [({ data, operation }) => operation === 'create' ? { ...data, workspaceId: `SM-${randomUUID().slice(0, 12)}` } : data] },
  fields: [
    txt('name', true),
    { name: 'role', type: 'select', options: ['patient', 'doctor'], defaultValue: 'patient', required: true, access: { update: managedField.update } },
    { name: 'workspaceId', type: 'text', unique: true, access: { update: denied } },
  ],
}

export const Facilities: CollectionConfig = {
  slug: 'facilities', admin: { useAsTitle: 'name', group: 'Smile' },
  access: { read: () => true, create: admin, update: admin, delete: denied },
  fields: [txt('name', true), txt('area', true), txt('city', true), { name: 'latitude', type: 'number', min: -90, max: 90 }, { name: 'longitude', type: 'number', min: -180, max: 180 }],
}

export const Providers: CollectionConfig = {
  slug: 'providers', admin: { useAsTitle: 'name', group: 'Smile' },
  access: {
    read: ({ req }) => req.user?.collection === 'admins' ? true : req.user?.collection === 'users' ? { or: [{ verified: { equals: true } }, { owner: { equals: req.user.id } }] } : { verified: { equals: true } },
    create: trusted,
    update: ({ req }) => req.user?.collection === 'admins' ? true : req.context.smile === true ? own('owner')({ req }) : false,
    delete: denied,
  },
  fields: [
    txt('name', true), { name: 'slug', type: 'slug', useAsSlug: 'name' },
    { name: 'owner', type: 'relationship', relationTo: 'users', unique: true, access: { read: ({ req }) => req.user?.collection === 'admins' || req.context.smile === true, update: denied } },
    { name: 'facility', type: 'relationship', relationTo: 'facilities', required: true, access: { update: managedField.update } },
    { name: 'certificate', type: 'upload', relationTo: 'care-files', access: { read: ({ req }) => req.user?.collection === 'admins', update: denied } },
    { name: 'specialty', type: 'select', required: true, options: specialties, access: { update: managedField.update } },
    txt('qualifications', true), notes('bio'),
    { name: 'image', type: 'upload', relationTo: 'media', access: managedField },
    { name: 'verified', type: 'checkbox', defaultValue: false, access: managedField },
    { name: 'demo', type: 'checkbox', defaultValue: false, access: managedField },
    { name: 'status', type: 'select', required: true, defaultValue: 'On Leave', options: status },
    { name: 'rating', type: 'number', min: 0, max: 5, access: managedField },
    { name: 'minutes', label: 'Minutes per consultation', type: 'number', min: 5, max: 120, defaultValue: 15, access: managedField },
  ],
}

export const CareFiles: CollectionConfig = {
  slug: 'care-files', admin: { useAsTitle: 'title', group: 'Smile' },
  access: {
    create: trusted,
    read: ({ req }) => req.user?.collection === 'admins' ? { kind: { equals: 'certificate' } } : req.user?.collection === 'users'
      ? { or: [{ owner: { equals: req.user.id } }, { and: [{ kind: { equals: 'medical' } }, { sharedWith: { equals: req.user.id } }] }] } : false,
    update: ({ req }) => req.context.smile === true ? own('owner')({ req }) : false, delete: denied,
  },
  upload: {
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    modifyResponseHeaders: ({ headers }) => { headers.set('Cache-Control', 'private, no-store') },
  },
  fields: [
    txt('title', true), { name: 'kind', type: 'select', required: true, options: ['medical', 'certificate'], access: { update: denied } },
    { name: 'owner', type: 'relationship', relationTo: 'users', required: true, index: true, access: { update: denied } },
    { name: 'sharedWith', type: 'relationship', relationTo: 'users', hasMany: true, access: { read: ({ req }) => req.context.smile === true } },
  ],
}

const visitRead: Access = ({ req }) => {
  if (req.context.smileMetrics === true) return true // Only aggregate counts are exposed by the service.
  if (req.user?.collection !== 'users') return false
  return { or: [{ patient: { equals: req.user.id } }, { clinician: { equals: req.user.id } }] }
}
export const Visits: CollectionConfig = {
  slug: 'visits', admin: { hidden: true },
  access: { create: trusted, read: visitRead, update: ({ req }) => req.context.smile === true ? visitRead({ req }) : false, delete: denied },
  hooks: {
    beforeValidate: [async ({ data, originalDoc, operation, req }) => {
      if (!data) return data
      if (operation === 'create') {
        if (req.user?.collection !== 'users' || req.user.role !== 'patient' || data.patient !== req.user.id) throw new APIError('Patient account required.', 403)
        const provider = await req.payload.findByID({ collection: 'providers', id: data.provider, req, overrideAccess: false, depth: 0 })
        if (!provider.verified || !provider.owner || provider.demo || provider.status === 'On Leave') throw new APIError('This doctor is not accepting appointments.', 409)
        return { ...data, clinician: provider.owner, token: randomInt(10000000, 99999999).toString(), status: 'Waiting', reviewed: false, patientKey: `${req.user.id}:${provider.id}` }
      }
      if (!originalDoc) return data
      if (data.status === 'In consultation') return { ...data, activeKey: String(originalDoc.clinician) }
      if (data.status === 'Completed' || data.status === 'Cancelled') return { ...data, activeKey: null, patientKey: null }
      return data
    }],
  },
  fields: [
    { name: 'provider', type: 'relationship', relationTo: 'providers', required: true, index: true, access: { update: denied } },
    { name: 'patient', type: 'relationship', relationTo: 'users', required: true, index: true, access: { update: denied } },
    { name: 'clinician', type: 'relationship', relationTo: 'users', required: true, index: true, access: { update: denied } },
    { name: 'token', type: 'text', unique: true, required: true, access: { update: denied } },
    { name: 'activeKey', type: 'text', unique: true, access: { read: denied } },
    { name: 'patientKey', type: 'text', unique: true, access: { read: denied } },
    { name: 'status', type: 'select', options: ['Waiting', 'In consultation', 'Completed', 'Cancelled'], defaultValue: 'Waiting', index: true, required: true },
    { name: 'reviewed', type: 'checkbox', defaultValue: false },
    txt('name', true), { name: 'dob', type: 'date', required: true },
    { name: 'weight', type: 'number', min: 0.3, max: 600 }, { name: 'height', type: 'number', min: 20, max: 280 },
    txt('blood'), txt('address'), notes('history'),
    notes('transcript'), notes('summary'), notes('diagnosis'), notes('prescription'), notes('tests'),
  ],
}
