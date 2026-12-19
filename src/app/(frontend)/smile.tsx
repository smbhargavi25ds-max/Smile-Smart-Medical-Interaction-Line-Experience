'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'

const icons: Record<string, ReactNode> = {
  smile: <><path d="M5 13a7 7 0 0 0 14 0"/><path d="M8 8h.01M16 8h.01" strokeWidth="3.1"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 4.5 4.5"/></>,
  pin: <><path d="M20 10c0 5-8 10-8 10s-8-5-8-10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
  down: <path d="m7 10 5 5 5-5"/>,
  right: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  left: <path d="M20 12H5m6-6-6 6 6 6"/>,
  shield: <><path d="M12 22s7-3.5 7-9V5l-7-3-7 3v8c0 5.5 7 9 7 9Z"/><path d="m9 12 2 2 4-4"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  heart: <><path d="M20.8 8.5c0-5.2-6.1-6.4-8.8-2.3-2.8-4.1-8.8-2.9-8.8 2.3C3.2 14 12 20 12 20s8.8-6 8.8-11.5Z"/><path d="M6 11h3l1-2 2 4 1-2h4"/></>,
  steth: <><path d="M6 3H4v6a5 5 0 0 0 10 0V3h-2M9 14v3a4 4 0 0 0 8 0v-2"/><circle cx="17" cy="12" r="3"/></>,
  skin: <><path d="M12 3c2.5 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3.5-7 6-11Z"/><path d="M9 15a3 3 0 0 0 3 2.5"/></>,
  baby: <><circle cx="12" cy="13" r="8"/><path d="M9.5 16a3 3 0 0 0 5 0M9 12h.01M15 12h.01M11 5c-1 1-1 3 1.5 3"/></>,
  bone: <path d="M6.8 13.8 14 6.6a2.8 2.8 0 0 1 4.7-2.7c.6.6.8 1.3.8 2a2.8 2.8 0 1 1-2.1 4.6l-7.2 7.2a2.8 2.8 0 1 1-4.7 2.7c-.6-.6-.8-1.3-.8-2a2.8 2.8 0 1 1 2.1-4.6Z"/>,
  tooth: <path d="M12 5c-4-3.3-9-1-8 4 .5 2 1.5 3 2 6l.8 4c.3 1.4 2.3 1.5 2.8 0l1.1-4c.4-1.3 2.2-1.3 2.6 0l1.1 4c.5 1.5 2.5 1.4 2.8 0l.8-4c.5-3 1.5-4 2-6 1-5-4-7.3-8-4Z"/>,
  chat: <><path d="M20 11.5a8 8 0 0 1-8 8 9 9 0 0 1-3.5-.7l-4.5 1 1-4A8 8 0 1 1 20 11.5Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.8"/></>,
  sparkle: <><path d="M12 2.5c0 6-3.5 9.5-9.5 9.5 6 0 9.5 3.5 9.5 9.5 0-6 3.5-9.5 9.5-9.5-6 0-9.5-3.5-9.5-9.5Z"/></>,
  calendar: <><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-11 5h6"/></>,
  star: <path d="m12 3 2.6 5.5 6 .8-4.4 4.3 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.3l6-.8Z"/>,
  x: <path d="m6 6 12 12M18 6 6 18"/>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  mic: <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 1 0 14 0v-1m-7 8v3"/></>,
}

function Icon({ name, size = 20, className = '' }: { name: string; size?: number; className?: string }) {
  return <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill={name === 'star' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{icons[name] ?? icons.sparkle}</svg>
}

const specs = [
  { name: 'General Medicine', icon: 'steth', color: 'bg-[#f8e6df] text-[#9b4337]' },
  { name: 'Cardiology', icon: 'heart', color: 'bg-[#f9e4e8] text-[#a73d54]' },
  { name: 'Dermatology', icon: 'skin', color: 'bg-[#eee6f7] text-[#6d4a89]' },
  { name: 'Pediatrics', icon: 'baby', color: 'bg-[#fff0d7] text-[#8b5c1a]' },
  { name: 'Orthopedics', icon: 'bone', color: 'bg-[#dfede7] text-[#386b58]' },
  { name: 'Dentistry', icon: 'tooth', color: 'bg-[#e3eaf6] text-[#466390]' },
]
type ID = string | number
type Facility = { id: ID; name: string; city: string; area: string; latitude?: number; longitude?: number }
type Doctor = { id: ID; name: string; specialty: string; qualifications: string; rating?: number; wait?: number; minutes?: number; status: string; facility: Facility | null; image?: string; verified: boolean; demo?: boolean; bio?: string; distance?: number }
type FileView = { id: ID; title: string; createdAt: string; sharedWith: ID[] }
type Visit = { id: ID; provider: ID; name: string; dob: string; weight?: string; height?: string; blood?: string; address?: string; history?: string; token: string; status: string; reviewed: boolean; ahead: number; summary?: string; transcript?: string; prescription?: string; diagnosis?: string; tests?: string; sharedFiles?: FileView[] }
type Snapshot = { providers: Doctor[]; facilities: Facility[]; user: { name: string; role: 'patient' | 'doctor'; workspaceId?: string } | null; profile: Doctor | null; visits: Visit[]; files: FileView[] }
const empty: Snapshot = { providers: [], facilities: [], user: null, profile: null, visits: [], files: [] }
const samples: Doctor[] = [
  { id: 'sample-1', name: 'Dr. Ananya Sharma', specialty: 'General Medicine', qualifications: 'MBBS, MD · 12 years experience', facility: { id: 's1', name: 'Manipal Hospital', area: 'Indiranagar', city: 'Bengaluru' }, status: 'Available', rating: 4.9, wait: 15, distance: 1.2, image: '/smile/doctor-0.webp', verified: true, demo: true, bio: 'A sample primary-care profile for exploring the smile experience.' },
  { id: 'sample-2', name: 'Dr. Rohan Mehta', specialty: 'Cardiology', qualifications: 'MBBS, DM · 15 years experience', facility: { id: 's2', name: 'Apollo Clinic', area: 'Koramangala', city: 'Bengaluru' }, status: 'Busy', rating: 4.8, wait: 35, distance: 2.4, image: '/smile/doctor-1.webp', verified: true, demo: true, bio: 'A sample cardiology profile for exploring the smile experience.' },
  { id: 'sample-3', name: 'Dr. Priya Menon', specialty: 'Dermatology', qualifications: 'MBBS, MD · 10 years experience', facility: { id: 's3', name: 'Cloudnine Clinic', area: 'Jayanagar', city: 'Bengaluru' }, status: 'Available', rating: 4.9, wait: 10, distance: 3.1, image: '/smile/doctor-2.webp', verified: true, demo: true, bio: 'A sample dermatology profile for exploring the smile experience.' },
]
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-clay px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#8b3221] disabled:opacity-55'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-bold text-ink transition hover:border-clay hover:text-clay disabled:opacity-50'
const input = 'min-h-11 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted'
const surface = 'rounded-[24px] border border-line bg-white'
const shell = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12'
const exampleTranscript = 'Doctor: We reviewed the concerns you brought up and discussed the next steps.\nPatient: I will review the written plan after the visit.'

function Logo({ light = false }: { light?: boolean }) {
  return <span className="inline-flex items-center gap-2.5"><span className={`grid size-9 place-items-center rounded-[11px] ${light ? 'bg-coral text-ink' : 'bg-clay text-white'}`}><Icon name="smile" size={24}/></span><span className="text-[31px] leading-none font-extrabold tracking-[-.085em]">smile<span className="text-clay">.</span></span></span>
}

function Photo({ src, alt, className, sizes }: { src?: string; alt: string; className?: string; sizes: string }) {
  const [broken, setBroken] = useState(false)
  return <div className={`relative isolate overflow-hidden bg-[#eaddcd] ${className ?? ''}`}>
    <div className="absolute inset-0 grid place-items-center text-clay" aria-hidden="true"><Icon name="user" size={32}/></div>
    {src && !broken && <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" onError={() => setBroken(true)} preload={src === '/smile/hero.webp'}/>}
  </div>
}

function Status({ status }: { status: string }) {
  const tone = status === 'Available' || status === 'Completed' ? 'bg-[#e8f2e9] text-[#286144]' : status === 'Busy' || status === 'Waiting' ? 'bg-[#faedd7] text-[#80531c]' : 'bg-[#f3eaf4] text-[#714978]'
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}><span className="size-1.5 rounded-full bg-current"/>{status}</span>
}

function DoctorCard({ doctor, open, book }: { doctor: Doctor; open: () => void; book: () => void }) {
  return <article className={`${surface} flex min-w-0 flex-col p-4.5 transition hover:border-[#d7b5a9] sm:p-5`}>
    <div className="flex items-start gap-3.5">
      <Photo key={doctor.image} src={doctor.image} alt={`${doctor.name} portrait`} sizes="64px" className="size-[62px] shrink-0 rounded-[17px]"/>
      <div className="min-w-0 flex-1 pt-0.5">
        <button onClick={open} className="flex min-h-7 max-w-full items-center gap-1.5 rounded text-left text-[17px] leading-tight font-extrabold tracking-[-.025em] hover:text-clay">{doctor.name}{doctor.verified && <span aria-label={doctor.demo ? 'Sample verification badge' : 'Verified doctor'} title={doctor.demo ? 'Sample verification badge' : 'Verified doctor'} className="shrink-0 text-[#36735a]"><Icon name="shield" size={16}/></span>}</button>
        <p className="mt-1 text-sm font-semibold text-muted">{doctor.specialty}</p>
        <p className="mt-1 text-sm text-muted">{doctor.qualifications}</p>
      </div>
    </div>
    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted">
      {doctor.rating != null && <span className="inline-flex items-center gap-1 font-bold text-ink"><Icon name="star" size={15} className="text-[#a66a15]"/>{doctor.rating.toFixed(1)}</span>}
      <span className="inline-flex items-center gap-1.5"><Icon name="pin" size={15}/>{doctor.facility?.name ?? 'Facility not listed'}{doctor.distance != null ? ` · ${doctor.distance.toFixed(1)} km` : ''}</span>
    </div>
    <div className="mt-auto pt-4"><div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
      <Status status={doctor.status}/>
      {doctor.status !== 'On Leave' && <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Icon name="clock" size={15}/>{doctor.wait ? `~${doctor.wait} min wait` : 'No current wait'}</span>}
    </div>
    <button onClick={book} disabled={doctor.status === 'On Leave'} className={`${secondary} mt-3 w-full border-[#e7c7ba] text-clay`}>{doctor.demo ? 'Preview booking' : 'Book Appointment'}<Icon name="right" size={16}/></button></div>
  </article>
}

function Heading({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2"><div><h2 className="font-display text-[31px] leading-tight font-semibold tracking-[-.045em] sm:text-[34px]">{title}</h2><p className="mt-1.5 text-sm text-muted sm:text-[15px]">{text}</p></div>{action}</div>
}

function Panel({ eyebrow, title, text, children, back }: { eyebrow: string; title: string; text?: string; children: ReactNode; back: () => void }) {
  return <section className="mx-auto max-w-[860px] py-8 sm:py-12">
    <button className="mb-4 inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-clay" onClick={back}><Icon name="left" size={16}/> Back</button>
    <div className={`${surface} p-5 sm:p-9`}>
      <p className="mb-2 text-xs font-extrabold tracking-[.16em] text-clay uppercase">{eyebrow}</p>
      <h1 className="font-display text-4xl leading-tight font-semibold tracking-[-.045em] sm:text-5xl">{title}</h1>
      {text && <p className="mt-3 text-[15px] leading-relaxed text-muted">{text}</p>}
      <div className="mt-6">{children}</div>
    </div>
  </section>
}

function Field({ label, name, type = 'text', required = false, initial, children, ...limits }: { label: string; name: string; type?: string; required?: boolean; initial?: string; children?: ReactNode; min?: string; max?: string; step?: string; minLength?: number; maxLength?: number; accept?: string }) {
  return <label className="grid content-start gap-1.5 text-sm font-bold text-ink">{label}{children ?? (type === 'textarea' ? <textarea name={name} required={required} defaultValue={initial} rows={3} maxLength={6000} className={input}/> : <input name={name} type={type} required={required} defaultValue={initial} className={input} {...limits}/>)}</label>
}
const same = (left: ID | undefined, right: ID | undefined) => String(left) === String(right)
const pages = ['home','discover','profile','book','patient','doctor','onboarding','queue','visit','consultation','summary','documents','dashboard','how']
const pack = (page: string, id?: ID) => `#${page}${id == null ? '' : `/${id}`}`
const routes = (hash: string) => {
  const [page, id] = hash.slice(1).split('/')
  return { page: pages.includes(page) ? page : 'home', id }
}
const copy = {
  en: { find: 'Find Doctors', how: 'How it Works', visits: 'My Visits', login: 'Patient Login', portal: 'Doctor Portal', assistant: 'Smile Assistant', greeting: 'Hi! I can help you find a doctor, understand the queue, or get to your documents. I don’t provide medical advice.' },
  hi: { find: 'डॉक्टर खोजें', how: 'कैसे काम करता है', visits: 'मेरी मुलाक़ातें', login: 'मरीज़ लॉगिन', portal: 'डॉक्टर पोर्टल', assistant: 'स्माइल सहायक', greeting: 'नमस्ते! मैं डॉक्टर खोजने, कतार समझने और दस्तावेज़ खोलने में मदद कर सकता हूँ। मैं चिकित्सीय सलाह नहीं देता।' },
  kn: { find: 'ವೈದ್ಯರನ್ನು ಹುಡುಕಿ', how: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ', visits: 'ನನ್ನ ಭೇಟಿಗಳು', login: 'ರೋಗಿಯ ಲಾಗಿನ್', portal: 'ವೈದ್ಯರ ಪೋರ್ಟಲ್', assistant: 'ಸ್ಮೈಲ್ ಸಹಾಯಕ', greeting: 'ನಮಸ್ಕಾರ! ವೈದ್ಯರನ್ನು ಹುಡುಕಲು, ಸರದಿಯನ್ನು ತಿಳಿಯಲು ಅಥವಾ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಲು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ನಾನು ವೈದ್ಯಕೀಯ ಸಲಹೆ ನೀಡುವುದಿಲ್ಲ.' },
}
const navi = {
  en: ['Find a doctor','Check my queue','My documents','How booking works'],
  hi: ['डॉक्टर खोजें','मेरी कतार देखें','मेरे दस्तावेज़','बुकिंग कैसे करें'],
  kn: ['ವೈದ್ಯರನ್ನು ಹುಡುಕಿ','ನನ್ನ ಸರದಿ ನೋಡಿ','ನನ್ನ ದಾಖಲೆಗಳು','ಬುಕಿಂಗ್ ಹೇಗೆ'],
}

export default function Smile() {
  const [nav, setNav] = useState({ page: 'home', id: undefined as string | undefined })
  const [data, setData] = useState<Snapshot>(empty)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const [authMode, setAuthMode] = useState(false)
  const [resume, setResume] = useState<{ page: string; id?: ID } | null>(null)
  const [q, setQ] = useState('')
  const [area, setArea] = useState('Bengaluru')
  const [spec, setSpec] = useState('')
  const [sort, setSort] = useState('near')
  const [liveOnly, setLiveOnly] = useState(false)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [language, setLanguage] = useState<keyof typeof copy>('en')
  const [mobile, setMobile] = useState(false)
  const [chat, setChat] = useState(false)
  const [question, setQuestion] = useState('')
  const [chatRoute, setChatRoute] = useState('')
  const [sample, setSample] = useState<Visit | null>(null)
  const [showTranscript, setShowTranscript] = useState(false)
  const chatButton = useRef<HTMLButtonElement>(null)
  const chatHeading = useRef<HTMLHeadingElement>(null)
  const main = useRef<HTMLElement>(null)
  const l = copy[language]

  const refresh = useCallback(async () => {
    try {
      const result = await fetch('/api/smile', { cache: 'no-store' })
      if (!result.ok) throw new Error('Live directory unavailable. Demo profiles are still available.')
      const next = await result.json() as Snapshot
      setData(next)
      return next
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Live directory unavailable.')
      return null
    } finally { setLoaded(true) }
  }, [])
  useEffect(() => {
    const update = () => setNav(routes(window.location.hash))
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => { void refresh() }, [refresh])
  useEffect(() => {
    if (!['queue','dashboard','visit','consultation'].includes(nav.page) || !data.user) return
    const timer = window.setInterval(() => { if (!document.hidden) void refresh() }, 6000)
    return () => window.clearInterval(timer)
  }, [nav.page, data.user?.role, refresh])
  useEffect(() => { if (chat) chatHeading.current?.focus() }, [chat])
  function go(page: string, id?: ID, keepMessage = false) {
    if (!keepMessage) { setError(''); setNotice('') }
    setMobile(false)
    setShowTranscript(false)
    const hash = pack(page, id)
    if (window.location.hash !== hash) window.location.hash = hash
    setNav({ page, id: id == null ? undefined : String(id) })
    main.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  function authenticate(role: 'patient' | 'doctor', next?: { page: string; id?: ID }) { setResume(next ?? null); setAuthMode(false); go(role) }
  async function send(action: string, payload?: FormData | Record<string, string>) {
    if (pending) return null
    const form = payload instanceof FormData ? payload : new FormData()
    if (payload && !(payload instanceof FormData)) for (const [key, value] of Object.entries(payload)) form.set(key, value)
    form.set('action', action)
    setPending(true)
    setError('')
    setNotice('')
    try {
      const res = await fetch('/api/smile', { method: 'POST', body: form })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error ?? 'Could not save the change.')
      return { ...result, snapshot: await refresh() as Snapshot | null }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the change.')
      return null
    } finally { setPending(false) }
  }
  function formAction(event: FormEvent<HTMLFormElement>, action: string, onSuccess?: () => void) {
    event.preventDefault()
    void send(action, new FormData(event.currentTarget)).then(result => { if (result) onSuccess?.() })
  }
  function openBook(doctor: Doctor) {
    if (!doctor.demo && data.user?.role !== 'patient') authenticate('patient', { page: 'book', id: doctor.id })
    else go('book', doctor.id)
  }
  function locate() {
    if (!navigator.geolocation) { setNotice('Location is unavailable. Search by city or area instead.'); return }
    navigator.geolocation.getCurrentPosition(({ coords }) => { setCoords({ lat: coords.latitude, lng: coords.longitude }); setArea(''); setSort('near'); go('discover') }, () => setNotice('Location was not shared. Search by city or area instead.'), { timeout: 8000, maximumAge: 60000 })
  }
  const displayed = useMemo(() => {
    const lower = (x: string) => x.trim().toLowerCase()
    const rad = (value: number) => value * Math.PI / 180
    const measure = (facility: Facility | null) => {
      if (!coords || facility?.latitude == null || facility.longitude == null) return undefined
      const a = Math.sin(rad(facility.latitude - coords.lat) / 2) ** 2 + Math.cos(rad(coords.lat)) * Math.cos(rad(facility.latitude)) * Math.sin(rad(facility.longitude - coords.lng) / 2) ** 2
      return 12742 * Math.asin(Math.sqrt(Math.min(1, a)))
    }
    return [...data.providers, ...(liveOnly ? [] : samples)].filter(d => (!spec || spec === d.specialty) && lower(q).split(/\s+/).every(word => lower(`${d.name} ${d.specialty} ${d.facility?.name ?? ''}`).includes(word)) && (!lower(area) || lower(`${d.facility?.city ?? ''} ${d.facility?.area ?? ''} ${d.facility?.name ?? ''}`).includes(lower(area))))
      .map(d => ({ ...d, distance: d.demo ? d.distance : measure(d.facility) }))
      .sort((a, b) => Number(!!a.demo) - Number(!!b.demo) || (sort === 'wait' ? (a.status === 'On Leave' ? 1e6 : a.wait ?? 1e5) - (b.status === 'On Leave' ? 1e6 : b.wait ?? 1e5) : sort === 'rating' ? (b.rating ?? 0) - (a.rating ?? 0) : (a.distance ?? 1e5) - (b.distance ?? 1e5)))
  }, [q, area, spec, liveOnly, sort, coords, data.providers])
  const activeDoctor = [...data.providers, ...samples].find(d => same(d.id, nav.id))
  const currentVisit = nav.id === 'sample' ? sample : data.visits.find(v => same(v.id, nav.id))
  const doctorFor = (id: ID) => [...data.providers, ...samples].find(d => same(d.id, id))
  const isDoctor = data.user?.role === 'doctor'
  const waiting = data.visits.filter(v => v.status === 'Waiting')
  const patientRequired = (title: string, page: string) => <Panel eyebrow="Patient workspace" title={title} text={loaded ? 'Sign in to your patient account to use this workspace.' : 'Checking your session…'} back={() => go('home')}><button className={primary} onClick={() => authenticate('patient', { page })}>Patient login <Icon name="right" size={16}/></button></Panel>
  const search = (event: FormEvent) => { event.preventDefault(); setSpec(''); go('discover') }
  const categories = <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">{specs.map(s => <button key={s.name} className={`${surface} flex min-h-[104px] flex-col items-center justify-center gap-2.5 px-2 py-3 text-center text-sm font-bold transition hover:-translate-y-0.5 hover:border-[#d9b0a3] hover:text-clay`} onClick={() => { setSpec(s.name); setQ(''); go('discover') }}><span className={`grid size-[43px] place-items-center rounded-[14px] ${s.color}`}><Icon name={s.icon} size={24}/></span>{s.name}</button>)}</div>
  const grid = (doctors: Doctor[]) => <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{doctors.map(d => <DoctorCard key={d.id} doctor={d} open={() => go('profile', d.id)} book={() => openBook(d)}/>)}</div>
  const signOut = () => void send('logout').then(result => { if (result) { setSample(null); go('home') } })
  const languageSelect = <label className="relative flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-muted"><Icon name="globe" size={17}/><span className="sr-only">Language</span><select value={language} onChange={e => setLanguage(e.target.value as keyof typeof copy)} className="min-h-11 max-w-[90px] appearance-none bg-transparent pr-4 text-sm"><option value="en">English</option><option value="hi">हिन्दी</option><option value="kn">ಕನ್ನಡ</option></select><Icon name="down" size={13} className="pointer-events-none absolute right-1.5"/></label>

  let view: ReactNode
  if (nav.page === 'home') {
    const nearby = data.providers.length ? data.providers.slice(0, 3) : samples
    view = <>
      <section className="relative mt-6 grid gap-8 overflow-hidden rounded-[30px] border border-[#f0e4d7] bg-[#f5ede3] px-6 py-7 sm:mt-8 sm:px-9 sm:py-9 lg:min-h-[418px] lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:gap-10 lg:px-[44px] lg:py-[30px]">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[220px] -left-[142px] size-[480px] rounded-full border border-[#ead9c9]"/>
        <div className="relative z-10 min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#e9d5c7] bg-[#fbf4eb] px-3 py-1.5 text-xs font-extrabold tracking-[.12em] text-[#87432f] uppercase"><Icon name="sparkle" size={14}/> Healthcare, made human</span>
          <h1 className="mt-4 font-display text-[clamp(2.8rem,5.1vw,4.65rem)] leading-[1.04] font-semibold tracking-[-.055em]">Better care starts<br className="hidden min-[420px]:block"/> with <em className="font-medium text-clay">a smile.</em></h1>
          <p className="mt-4 max-w-[400px] text-[16px] leading-[1.65] text-muted">Find verified doctors nearby, book your visit, and know exactly where you stand in line. All in one place.</p>
          <form onSubmit={search} className="mt-6 grid max-w-[540px] gap-1.5 rounded-2xl border border-[#e8dcd0] bg-white p-1.5 shadow-[0_4px_18px_#5740290b] sm:grid-cols-[1.2fr_.85fr_auto] sm:items-center">
            <label className="flex min-w-0 items-center gap-2.5 px-2.5 text-muted"><Icon name="search" size={19} className="shrink-0"/><span className="sr-only">Doctor or specialty</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="Doctor, specialty…" className="min-h-11 w-full min-w-0 rounded bg-white text-sm text-ink placeholder:text-muted"/></label>
            <label className="flex min-w-0 items-center gap-2 border-[#ece3da] px-2.5 text-clay sm:border-l"><Icon name="pin" size={18} className="shrink-0"/><span className="sr-only">City or area</span><input value={area} onChange={e => setArea(e.target.value)} placeholder="City or area" className="min-h-11 w-full min-w-0 rounded bg-white text-sm font-semibold text-ink placeholder:text-muted"/></label>
            <button className={`${primary} sm:px-4`} type="submit">Find Care<Icon name="right" size={16}/></button>
          </form>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-muted"><span className="inline-flex items-center gap-1.5"><Icon name="shield" size={16} className="text-[#397357]"/> Verified doctors</span><span className="inline-flex items-center gap-1.5"><Icon name="clock" size={16} className="text-clay"/> Live queue updates</span><span className="inline-flex items-center gap-1.5"><Icon name="globe" size={16} className="text-[#715677]"/> Multilingual help</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[580px] lg:pr-2">
          <Photo src="/smile/hero.webp" alt="A smiling doctor in a sunlit clinic" sizes="(max-width: 1024px) 90vw, 540px" className="aspect-[1.45] w-full rounded-[23px] lg:aspect-[1.39] lg:max-h-[354px]"/>
          <span className="absolute -top-3 right-0 grid size-10 place-items-center rounded-full bg-[#f7c7ae] text-[#83442f] sm:-right-1"><Icon name="sparkle" size={22}/></span>
          <div className="absolute right-2 bottom-3 flex max-w-[95%] items-center gap-2.5 rounded-xl border border-white bg-white px-3 py-2 shadow-[0_5px_30px_#37200d22] sm:right-0 sm:bottom-5 sm:px-3.5 sm:py-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#e8f1e6] text-[#326b51]"><Icon name="shield" size={20}/></span><div><p className="text-sm font-extrabold">Verified care network</p><p className="mt-0.5 text-xs font-medium text-muted">Doctors, clinics &amp; hospitals</p></div>
          </div>
        </div>
      </section>
      <section className="mt-8 sm:mt-[34px]"><Heading title="Browse by specialty" text="Find the right care, whatever you need." action={<button onClick={() => { setSpec(''); setQ(''); go('discover') }} className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-clay">All specialties <Icon name="right" size={16}/></button>}/>{categories}</section>
      <section className="mt-8 pb-9 sm:mt-9"><Heading title="Doctors near you" text={data.providers.length ? 'Explore verified care from the live directory.' : 'Explore sample doctors in Bengaluru and see how smile works.'} action={<button onClick={() => { setSpec(''); setQ(''); go('discover') }} className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-clay">View all doctors <Icon name="right" size={16}/></button>}/>{grid(nearby)}</section>
      <section className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-line bg-[#f5ede3] p-6 sm:p-8"><div><p className="text-xs font-extrabold uppercase tracking-[.15em] text-clay">Your visit, at your pace</p><h2 className="mt-2 font-display text-3xl font-semibold">Less waiting. More caring.</h2></div><button className={primary} onClick={() => go('how')}>See how it works <Icon name="right" size={16}/></button></section>
    </>
  } else if (nav.page === 'discover') {
    view = <section className="py-9 sm:py-12">
      <p className="text-xs font-extrabold tracking-[.15em] text-clay uppercase">Smile directory</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Find the right doctor</h1>
      <p className="mt-3 text-muted">Compare specialties, facilities and estimated wait times.</p>
      <div className={`${surface} mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4`}>
        <Field name="search" label="Doctor, specialty or clinic"><input className={input} placeholder="Search the directory" value={q} onChange={e => setQ(e.target.value)}/></Field>
        <Field name="location" label="City or area"><input className={input} placeholder="Any location" value={area} onChange={e => setArea(e.target.value)}/></Field>
        <Field name="sort" label="Sort by"><select className={input} value={sort} onChange={e => setSort(e.target.value)}><option value="near">Nearest first</option><option value="wait">Shortest wait</option><option value="rating">Highest rating</option></select></Field>
        <button onClick={locate} className={`${secondary} self-end`}><Icon name="pin" size={16}/> Use my location</button>
      </div>
      <div className="my-5 flex flex-wrap items-center gap-2">{['All specialties', ...specs.map(s => s.name)].map((s, i) => <button key={s} className={`${(!spec && !i) || spec === s ? primary : secondary} !rounded-full`} aria-pressed={(!spec && !i) || spec === s} onClick={() => setSpec(i ? s : '')}>{s}</button>)}</div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="font-bold">{displayed.length} {displayed.length === 1 ? 'result' : 'results'}{displayed.some(d => d.demo) ? ' · includes sample profiles' : ''}</p><label className="inline-flex min-h-11 items-center gap-2 text-sm font-bold"><input type="checkbox" checked={liveOnly} onChange={e => setLiveOnly(e.target.checked)} className="size-4 accent-clay"/> Live providers only</label></div>
      {displayed.length ? grid(displayed) : <div className={`${surface} p-7`}><h2 className="font-display text-2xl">No matching doctors</h2><p className="mt-2 text-muted">Try another specialty, check the spelling, or broaden the location.</p><button className={`${secondary} mt-4`} onClick={() => { setQ(''); setArea(''); setSpec(''); setLiveOnly(false) }}>Clear filters</button></div>}
    </section>
  } else if (nav.page === 'profile') {
    view = <Panel eyebrow={activeDoctor?.demo ? 'Sample doctor profile' : 'Verified provider directory'} title={activeDoctor?.name ?? 'Doctor profile'} text={activeDoctor?.qualifications} back={() => go('discover')}>
      {activeDoctor ? <><div className="flex flex-wrap items-center gap-4"><Photo src={activeDoctor.image} alt={`${activeDoctor.name} portrait`} sizes="120px" className="size-28 rounded-[20px]"/><div className="space-y-2 text-sm text-muted"><div className="font-bold text-ink">{activeDoctor.specialty}</div><div>{activeDoctor.facility?.name} · {activeDoctor.facility?.area}</div><Status status={activeDoctor.status}/><p>{activeDoctor.wait ? `Estimated wait: ${activeDoctor.wait} minutes` : 'No current wait'}</p></div></div><p className="mt-5 text-muted">{activeDoctor.bio || 'Contact the facility for more information about this provider.'}</p><button onClick={() => openBook(activeDoctor)} disabled={activeDoctor.status === 'On Leave'} className={`${primary} mt-6`}>{activeDoctor.demo ? 'Preview booking' : 'Book appointment'} <Icon name="right" size={16}/></button></> : <p>{loaded ? 'This doctor could not be found.' : 'Loading doctor…'}</p>}
    </Panel>
  } else if (nav.page === 'patient' || nav.page === 'doctor') {
    const role = nav.page
    view = <Panel eyebrow={role === 'doctor' ? 'Clinician workspace' : 'Patient workspace'} title={authMode ? 'Create your account' : role === 'doctor' ? 'Doctor login' : 'Patient login'} text={role === 'doctor' ? 'Manage your queue, review intake, and document consultations.' : 'Access your appointments, queue tokens, and private medical documents.'} back={() => go('home')}>
      {data.user?.role === role ? <div className="flex flex-wrap gap-2"><button className={primary} onClick={() => go(role === 'doctor' ? 'dashboard' : 'queue')}>Continue to workspace</button><button className={secondary} onClick={signOut}>Sign out</button></div> :
      <form className="grid max-w-md gap-4" onSubmit={async e => { e.preventDefault(); const payload = new FormData(e.currentTarget); payload.set('role', role); const result = await send(authMode ? 'signup' : 'login', payload); if (result) { if (resume) { go(resume.page, resume.id); setResume(null) } else go(role === 'doctor' ? 'dashboard' : 'queue') } }}>
        {authMode && <Field name="name" label="Full name" required maxLength={180}/>}
        <Field name="email" label="Email address" type="email" required maxLength={254}/>
        <Field name="password" label="Password" type="password" required minLength={8} maxLength={128}/>
        <button className={primary} disabled={pending}>{pending ? 'Please wait…' : authMode ? 'Create account' : 'Sign in'} <Icon name="right" size={16}/></button>
        <button className={secondary} type="button" onClick={() => { setError(''); setAuthMode(!authMode) }}>{authMode ? 'I already have an account' : `Create a ${role} account`}</button>
      </form>}
    </Panel>
  } else if (nav.page === 'book') {
    const demo = activeDoctor?.demo
    view = !demo && !data.user ? patientRequired('Book an appointment', 'discover') : <Panel eyebrow={demo ? 'Booking preview · no data is sent' : 'Book appointment'} title="Get your queue token" text={activeDoctor ? `Visit with ${activeDoctor.name} at ${activeDoctor.facility?.name}. Tokens are served in arrival order.` : 'Choose a doctor from the directory first.'} back={() => activeDoctor ? go('profile', activeDoctor.id) : go('discover')}>
      {activeDoctor && <form key={activeDoctor.id} className="grid gap-4" onSubmit={async e => {
        e.preventDefault()
        const fields = new FormData(e.currentTarget)
        if (demo) { setSample({ id: 'sample', provider: activeDoctor.id, token: 'SM-024', name: 'Demo patient', dob: '', status: 'Waiting', reviewed: false, ahead: 2 }); go('queue', 'sample'); return }
        fields.set('provider', String(activeDoctor.id))
        const result = await send('book', fields)
        if (result) go('queue', result.id)
      }}>
        {demo && <p className="rounded-xl bg-[#fbefe5] p-3 text-sm text-muted">This is a fictional booking. Please use the sample details, not real personal or medical information.</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="name" label="Full name" required initial={demo ? 'Demo patient' : data.user?.name} maxLength={180}/>
          <Field name="dob" label="Date of birth" type="date" required initial={demo ? '1995-05-12' : undefined} max={new Date().toLocaleDateString('en-CA')}/>
          <Field name="weight" label="Weight (kg)" type="number" min="0.3" max="600" step="0.1" initial={demo ? '65' : undefined}/>
          <Field name="height" label="Height (cm)" type="number" min="20" max="280" step="0.1" initial={demo ? '170' : undefined}/>
          <Field name="blood" label="Blood group"><select className={input} name="blood" defaultValue={demo ? 'O+' : ''}>{['','A+','A−','B+','B−','AB+','AB−','O+','O−','Unknown'].map(b => <option key={b} value={b}>{b || 'Select blood group'}</option>)}</select></Field>
          <Field name="address" label="Address" maxLength={180} initial={demo ? 'Sample address' : undefined}/>
        </div>
        <Field name="history" label="Relevant disease history" type="textarea"/>
        <label className="flex min-h-11 items-center gap-2 text-sm text-muted"><input type="checkbox" name="consent" required className="size-4 accent-clay"/>{demo ? 'I understand this is a booking preview.' : 'I consent to share this visit intake with the assigned verified doctor.'}</label>
        <button className={`${primary} justify-self-start`} disabled={pending}>{pending ? 'Booking…' : 'Confirm and get token'} <Icon name="right" size={16}/></button>
      </form>}
    </Panel>
  } else if (nav.page === 'queue') {
    const list = sample ? [sample, ...data.visits] : data.visits
    view = !data.user && !sample ? patientRequired('My visits', 'queue') : <Panel eyebrow="Patient workspace" title="My visits & live queue" text="Tokens are called first come, first served. Live visits refresh every six seconds." back={() => go('home')}>
      <div className="mb-4 flex flex-wrap gap-2"><button className={secondary} onClick={() => go('documents')}><Icon name="folder" size={17}/> Medical documents</button><button className={secondary} onClick={() => void refresh()}>Refresh queue</button>{data.user && <button className={secondary} onClick={signOut}>Sign out</button>}</div>
      {!list.length && <div className="rounded-xl bg-paper p-5"><p className="font-bold">No visits yet</p><p className="mt-1 text-muted">Find a doctor to book your first visit.</p></div>}
      <div className="space-y-3">{list.map(v => {
        const d = doctorFor(v.provider)
        return <article key={v.id} className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-bold text-clay">{v.id === 'sample' ? 'Sample token' : 'Queue token'}</p><h2 className="font-display text-3xl font-semibold">{v.token}</h2><p className="mt-1 text-sm text-muted">{d?.name ?? 'Your clinician'} · {d?.facility?.name ?? 'Care visit'}</p></div><Status status={v.status}/></div>
          {v.status === 'Waiting' && <p className="mt-3 text-sm font-bold">{v.ahead ? `${v.ahead} ahead of you · ~${v.ahead * (d?.minutes ?? 15)} min estimated` : 'You are next in line'}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {v.id === 'sample' && v.status === 'Waiting' && <button className={primary} onClick={() => { setSample({ ...v, status: 'In consultation', ahead: 0 }); go('consultation', v.id) }}>Preview being called</button>}
            {v.status === 'In consultation' && <button className={primary} onClick={() => go('consultation', v.id)}>Open consultation</button>}
            {v.status === 'Completed' && <button className={primary} onClick={() => go('summary', v.id)}>View visit summary</button>}
            {v.id !== 'sample' && v.status === 'Waiting' && <button disabled={pending} className={secondary} onClick={() => void send('cancel', { id: String(v.id) })}>Cancel token</button>}
          </div>
        </article>
      })}</div>
    </Panel>
  } else if (nav.page === 'dashboard' || nav.page === 'onboarding') {
    view = !isDoctor ? <Panel eyebrow="Clinician workspace" title="Doctor portal" text="Sign in with your doctor account to access your private queue." back={() => go('home')}><button className={primary} onClick={() => authenticate('doctor')}>Doctor login</button></Panel> : !data.profile || nav.page === 'onboarding' ? <Panel eyebrow="Doctor onboarding" title="Set up your workspace" text={`Workspace ${data.user?.workspaceId ?? ''} · Your listing stays private until your practice certificate is reviewed.`} back={() => go('home')}>
      {data.profile ? <p>Your application is on file. <button className={secondary} onClick={() => go('dashboard')}>Open workspace</button></p> : <form className="grid gap-4" onSubmit={e => formAction(e, 'onboard', () => go('dashboard'))}>
        <div className="grid gap-4 sm:grid-cols-2"><Field name="facility" label="Hospital or clinic"><select className={input} name="facility" defaultValue="" required><option value="" disabled>Select a facility</option>{data.facilities.map(f => <option key={f.id} value={f.id}>{f.name} · {f.area}</option>)}</select></Field><Field name="specialty" label="Specialty"><select className={input} name="specialty" required defaultValue=""><option value="" disabled>Select specialty</option>{specs.map(s => <option key={s.name}>{s.name}</option>)}</select></Field></div>
        <Field name="qualifications" label="Qualifications" required maxLength={180}/><Field name="bio" label="Public biography" type="textarea"/><Field name="file" label="Medical practice certificate (PDF/PNG/JPEG, up to 5 MB)" type="file" accept=".pdf,.png,.jpg,.jpeg" required/>
        {!data.facilities.length && <p className="text-sm text-muted">No facilities are currently listed. Try again once the directory is available.</p>}
        <div className="flex flex-wrap gap-2"><button className={primary} disabled={pending || !data.facilities.length}>Submit for verification</button><button className={secondary} type="button" onClick={signOut}>Sign out</button></div>
      </form>}
    </Panel> : <Panel eyebrow="Doctor workspace" title={`Welcome, ${data.user?.name}`} text={`${data.profile.facility?.name ?? ''} · Workspace ${data.user?.workspaceId ?? ''}`} back={() => go('home')}>
      {!data.profile.verified ? <div className="rounded-2xl bg-[#fbefe5] p-5"><h2 className="font-bold">Certificate under review</h2><p className="mt-1 text-sm text-muted">You won’t appear in the patient directory or receive bookings until a reviewer approves your profile.</p></div> :
      <>
        <div className="mb-4 flex flex-wrap items-end gap-3"><Field name="status" label="Your activity status"><select className={input} value={data.profile.status} disabled={pending} onChange={e => void send('availability', { status: e.target.value })}>{['Available','Busy','On Leave'].map(s => <option key={s}>{s}</option>)}</select></Field><button className={secondary} onClick={() => void refresh()}>Refresh queue</button></div>
        <div className="grid gap-3 sm:grid-cols-3">{[['Waiting', waiting.length], ['In consultation', data.visits.filter(v => v.status === 'In consultation').length], ['Completed', data.visits.filter(v => v.status === 'Completed').length]].map(([label, count]) => <div key={label} className="rounded-xl bg-paper p-4"><p className="text-sm font-bold text-muted">{label}</p><strong className="font-display text-3xl">{count}</strong></div>)}</div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-2xl font-semibold">Patient queue</h2><button className={primary} disabled={!waiting[0]?.reviewed || pending || data.visits.some(v => v.status === 'In consultation') || data.profile.status === 'On Leave'} onClick={async () => { const result = await send('call', { id: String(waiting[0].id) }); if (result) go('consultation', result.id) }}>Call next patient <Icon name="right" size={16}/></button></div>
        {!data.visits.length && <p className="mt-3 rounded-xl bg-paper p-4 text-muted">There are no patients in your queue yet.</p>}
        <div className="mt-3 space-y-2">{data.visits.map(v => <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3"><div><p className="font-bold">{v.name}</p><p className="text-sm text-muted">Token {v.token}{v.reviewed ? ' · Reviewed' : ''}</p></div><Status status={v.status}/><button className={secondary} onClick={() => go(v.status === 'In consultation' ? 'consultation' : v.status === 'Completed' ? 'summary' : 'visit', v.id)}>{v.status === 'Waiting' ? 'Review intake' : 'Open visit'}</button></div>)}</div>
      </>}
      <button className={`${secondary} mt-5`} onClick={signOut}>Sign out</button>
    </Panel>
  } else if (nav.page === 'visit' || nav.page === 'consultation' || nav.page === 'summary') {
    const v = currentVisit
    const demo = v?.id === 'sample'
    const title = nav.page === 'visit' ? 'Patient details' : nav.page === 'consultation' ? 'Consultation room' : 'Visit summary'
    view = <Panel eyebrow={demo ? 'Sample consultation' : 'Private clinical workspace'} title={title} text={v ? `${v.name} · Token ${v.token}` : undefined} back={() => go(isDoctor ? 'dashboard' : 'queue')}>
      {!v ? <p>{loaded ? 'This visit is not available in your workspace.' : 'Loading visit…'}</p> : nav.page === 'visit' ?
        <><dl className="grid gap-3 sm:grid-cols-2">{[['Date of birth', v.dob?.slice(0, 10)], ['Weight', v.weight ? `${v.weight} kg` : ''], ['Height', v.height ? `${v.height} cm` : ''], ['Blood group', v.blood], ['Address', v.address], ['Disease history', v.history]].map(([label, value]) => <div key={label} className="rounded-xl bg-paper p-3"><dt className="text-sm font-bold">{label}</dt><dd className="mt-1 break-words text-sm text-muted">{value || 'Not provided'}</dd></div>)}</dl><h2 className="mt-5 font-bold">Documents shared with you</h2><p className="mt-2 text-sm text-muted">{v.sharedFiles?.map(f => f.title).join(', ') || 'No documents were shared for this patient.'}</p>{isDoctor && v.status === 'Waiting' && <button disabled={pending || v.reviewed} className={`${primary} mt-5`} onClick={async () => { if (await send('review', { id: String(v.id) })) go('dashboard') }}>{v.reviewed ? 'Intake reviewed' : 'Approve intake for queue'}</button>}</>
      : nav.page === 'summary' ?
        <div className="space-y-3">{[['Consultation summary',v.summary], ['Diagnosis',v.diagnosis], ['Prescription',v.prescription], ['Recommended tests',v.tests], ['Transcript notes',v.transcript]].map(([label, text]) => <section className="rounded-xl bg-paper p-4" key={label}><h2 className="font-bold">{label}</h2><p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted">{text || 'Not recorded'}</p></section>)}{!isDoctor && <button className={secondary} onClick={() => go('documents')}>Open medical documents</button>}</div>
      : v.status !== 'In consultation' ? <p>This token is not currently in consultation.</p>
      : <div className="grid gap-5">
         <div className="rounded-2xl bg-[#f5ede3] p-4"><div className="flex items-center gap-2 font-bold"><Icon name="mic" size={18}/> Transcript &amp; assistance</div><p className="mt-1 text-sm text-muted">{demo ? 'Preview of how a transcript might look. No microphone is used.' : 'Recording, automatic translation, and AI summaries aren’t connected. Clinicians can enter transcript notes and a reviewed summary manually.'}</p>{demo && <><button className={`${secondary} mt-3`} onClick={() => setShowTranscript(!showTranscript)} aria-expanded={showTranscript}>{showTranscript ? 'Hide sample transcript' : 'Show sample transcript'}</button>{showTranscript && <p className="mt-3 whitespace-pre-wrap text-sm text-muted">{exampleTranscript}</p>}</>}</div>
         {demo ? <button className={`${primary} justify-self-start`} onClick={() => { setSample({ ...v, status: 'Completed', summary: 'This example shows how the reviewed visit summary and clinician notes appear together.', transcript: exampleTranscript }); go('summary', v.id) }}>Finish sample consultation</button> :
         isDoctor ? <form className="grid gap-4" onSubmit={async e => { e.preventDefault(); const form = new FormData(e.currentTarget); form.set('id', String(v.id)); if (await send('complete', form)) go('summary', v.id) }}>
           <Field name="transcript" label="Transcript notes" type="textarea"/><Field name="summary" label="Clinician-reviewed consultation summary" type="textarea" required/><Field name="diagnosis" label="Diagnosis" type="textarea"/><Field name="prescription" label="Prescription" type="textarea"/><Field name="tests" label="Recommended tests" type="textarea"/><button className={`${primary} justify-self-start`} disabled={pending}>Complete and share summary</button>
         </form> : <p className="text-muted">Your clinician will share the visit summary when the consultation is complete.</p>}
      </div>}
    </Panel>
  } else if (nav.page === 'documents') {
    view = data.user?.role !== 'patient' ? patientRequired('Medical documents', 'documents') : <Panel eyebrow="Patient workspace" title="Medical documents" text="Keep your previous records together. Only share a document with a doctor you choose." back={() => go('queue')}>
      <form className="grid gap-3 rounded-2xl border border-line bg-paper p-4 sm:grid-cols-2" onSubmit={e => { const form = e.currentTarget; formAction(e, 'upload', () => { form.reset(); setNotice('Document uploaded.') }) }}><Field name="title" label="Document name" maxLength={180}/><Field name="file" label="PDF, PNG or JPEG (up to 5 MB)" type="file" required accept=".pdf,.png,.jpg,.jpeg"/><button className={`${primary} justify-self-start`} disabled={pending}>Upload document</button></form>
      <h2 className="mt-6 font-display text-2xl font-semibold">Document history</h2><p className="mt-1 text-sm text-muted">Automatic document summaries are not connected.</p>
      {!data.files.length && <p className="mt-3 text-sm text-muted">You haven’t uploaded any documents yet.</p>}
      <div className="mt-4 grid gap-3">{data.files.map(f => <article key={f.id} className="rounded-xl border border-line p-4"><h3 className="font-bold">{f.title}</h3><p className="mt-1 text-sm text-muted">{new Date(f.createdAt).toLocaleDateString()} · Shared with {f.sharedWith.length} {f.sharedWith.length === 1 ? 'doctor' : 'doctors'}</p>{data.providers.filter(d => !d.demo).length > 0 && <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={e => { const grant = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') ?? 'yes'; e.preventDefault(); const form = new FormData(e.currentTarget); form.set('fileId', String(f.id)); form.set('grant', grant); void send('share', form).then(r => { if (r) setNotice(grant === 'yes' ? 'Document access granted.' : 'Document access revoked.') }) }}><Field label="Verified doctor" name="provider"><select className={input} name="provider" required defaultValue=""><option value="" disabled>Choose a doctor</option>{data.providers.filter(d => !d.demo).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field><button className={secondary} disabled={pending} value="yes">Share</button><button className={secondary} disabled={pending} value="no">Revoke access</button></form>}</article>)}</div>
    </Panel>
  } else {
    view = <Panel eyebrow="Smart Medical Interaction & Line Experience" title="Care without the guesswork" text="From finding a doctor to following up after your visit, here’s how smile works." back={() => go('home')}>
      <div className="grid gap-4 sm:grid-cols-3">{[['search','Find care','Filter by specialty, location, availability, or queue length.'],['calendar','Request a token','Complete your intake and join the doctor’s queue in arrival order.'],['clock','Follow your visit','Check your place in line and return later for the clinician’s summary.']].map(([icon, title, text]) => <section key={title} className="rounded-xl bg-paper p-4"><Icon className="text-clay" name={icon}/><h2 className="mt-3 font-bold">{title}</h2><p className="mt-1 text-sm text-muted">{text}</p></section>)}</div><button onClick={() => go('discover')} className={`${primary} mt-5`}>Find doctors <Icon name="right" size={16}/></button>
    </Panel>
  }

  const helpLinks = ['discover', 'queue', 'documents', 'how']
  return <div className="min-h-screen bg-paper text-ink">
    <header className="border-b border-line bg-[#fdfbf8]">
      <div className={`${shell} flex min-h-[72px] items-center justify-between gap-3`}>
        <a href="#home" aria-label="Smile home" className="flex min-h-11 shrink-0 items-center rounded" onClick={e => { e.preventDefault(); go('home') }}><Logo/></a>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex xl:gap-4">
          {[[l.find,'discover'], [l.how,'how'], [l.visits, 'queue']].map(([label, page]) => <a key={page} href={pack(page)} aria-current={nav.page === page ? 'page' : undefined} onClick={e => { e.preventDefault(); go(page) }} className={`inline-flex min-h-11 items-center rounded-lg px-2.5 text-sm font-bold hover:text-clay ${nav.page === page || (page === 'discover' && nav.page === 'home') ? 'text-clay' : 'text-muted'}`}>{label}</a>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {languageSelect}
          <button className={`${secondary} hidden sm:inline-flex`} onClick={() => data.user?.role === 'patient' ? go('queue') : authenticate('patient')}>{data.user?.role === 'patient' ? l.visits : l.login}</button>
          <button className={`${primary} hidden sm:inline-flex`} onClick={() => isDoctor ? go('dashboard') : authenticate('doctor')}><Icon name="steth" size={17}/>{l.portal}</button>
          <button className={`${secondary} lg:hidden !px-3`} aria-expanded={mobile} aria-label={mobile ? 'Close menu' : 'Open menu'} onClick={() => setMobile(!mobile)}><Icon name={mobile ? 'x' : 'menu'}/></button>
        </div>
      </div>
      {mobile && <nav aria-label="Mobile navigation" className={`${shell} grid grid-cols-2 gap-2 border-t border-line py-3 lg:hidden`}>{[[l.find,'discover'], [l.how,'how'], [l.visits,'queue'], ['Documents','documents']].map(([label, page]) => <button key={page} onClick={() => go(page)} className={secondary}>{label}</button>)}<button className={secondary} onClick={() => authenticate('patient')}>{l.login}</button><button className={primary} onClick={() => isDoctor ? go('dashboard') : authenticate('doctor')}>{l.portal}</button></nav>}
    </header>
    <main ref={main} tabIndex={-1} className={`${shell} min-h-[65vh] outline-none`}>
      {error && (nav.page !== 'home' || pending) && <p role="alert" className="mt-4 rounded-xl border border-[#eac4b6] bg-[#fff1e9] p-3 text-sm font-semibold text-[#8b3221]">{error}</p>}
      {notice && <p role="status" className="mt-4 rounded-xl border border-[#cbded0] bg-[#e8f2e9] p-3 text-sm font-semibold text-[#286144]">{notice}</p>}
      {view}
    </main>
    <footer className="border-t border-line bg-[#f5ede3]"><div className={`${shell} flex flex-wrap items-center justify-between gap-4 py-6 pb-23 sm:pb-6`}><div className="flex flex-wrap items-center gap-3"><a href="#home" aria-label="Smile home"><Logo/></a><p className="text-sm text-muted">Smart Medical Interaction &amp; Line Experience</p></div><button className="min-h-11 rounded px-2 text-sm font-bold text-clay" onClick={() => go('how')}>About smile</button></div></footer>
    {chat && <aside lang={language} aria-labelledby="assistant-title" className="fixed right-3 bottom-[83px] z-30 w-[min(360px,calc(100%-24px))] rounded-2xl border border-line bg-white p-4 shadow-[0_12px_55px_#3c201f25] sm:right-6" onKeyDown={e => { if (e.key === 'Escape') { setChat(false); chatButton.current?.focus() } }}>
      <div className="flex items-center justify-between gap-2"><h2 tabIndex={-1} ref={chatHeading} id="assistant-title" className="flex items-center gap-2 font-bold"><Icon name="sparkle" size={18} className="text-clay"/>{l.assistant}</h2><button className={`${secondary} !px-3`} aria-label="Close assistant" onClick={() => { setChat(false); chatButton.current?.focus() }}><Icon name="x" size={16}/></button></div>
      <p className="mt-3 rounded-xl bg-paper p-3 text-sm text-muted">{l.greeting}</p>
      <div className="my-3 grid grid-cols-2 gap-1.5">{helpLinks.map((page, i) => <button className={secondary} key={page} onClick={() => { go(page); setChat(false) }}>{navi[language][i]}</button>)}</div>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); const text = question.toLowerCase(); if (!text.trim()) return; setChatRoute(/queue|wait|कतार|ಸರದಿ/.test(text) ? 'queue' : /document|record|दस्तावेज़|ದಾಖಲೆ/.test(text) ? 'documents' : /book|appointment|बुक|ಬುಕಿಂಗ್/.test(text) ? 'how' : 'discover'); setQuestion('') }}><input aria-label="Ask for navigation help" className={input} value={question} onChange={e => setQuestion(e.target.value)} placeholder={language === 'hi' ? 'सवाल पूछें' : language === 'kn' ? 'ಪ್ರಶ್ನೆ ಕೇಳಿ' : 'Ask for navigation help…'}/><button aria-label="Send message" className={`${primary} !px-3`}><Icon name="right" size={18}/></button></form>
      {chatRoute && <p className="mt-2" aria-live="polite"><button className="min-h-11 rounded text-sm font-bold text-clay underline" onClick={() => { go(chatRoute); setChat(false) }}>{navi[language][helpLinks.indexOf(chatRoute)]} →</button></p>}
    </aside>}
    <button ref={chatButton} aria-expanded={chat} onClick={() => setChat(!chat)} className="fixed right-4 bottom-4 z-30 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-clay px-4 text-sm font-extrabold text-white shadow-[0_5px_20px_#8a3d3050] transition hover:bg-[#8b3221] sm:right-6 sm:bottom-5"><span className="grid size-7 place-items-center rounded-full bg-white text-clay"><Icon name="chat" size={18}/></span>{l.assistant}</button>
  </div>
}
