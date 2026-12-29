import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Check, ChevronRight, ChevronLeft, MapPin, Navigation, Search as SearchIcon,
  Construction, Route, Lightbulb, Trash2, Droplets, Waves, CircleDashed, TrafficCone,
  DoorClosed, Ban, Footprints, MoreHorizontal, PartyPopper, Sparkles,
} from 'lucide-react'
import PublicLayout from '../../components/layout/PublicLayout'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import Select from '../../components/ui/Select'
import ImageUploader from '../../components/forms/ImageUploader'
import LocationPicker from '../../components/maps/LocationPicker'
import StatusBadge from '../../components/ui/StatusBadge'
import PriorityBadge from '../../components/ui/PriorityBadge'
import { issueDetailsSchema } from '../../utils/validators'
import { CATEGORIES, CITIES } from '../../constants'
import { useAuth } from '../../context/AuthContext'
import { useIssues } from '../../context/IssueContext'
import { classNames, calculatePriority } from '../../utils/helpers'
import { categoryService } from '../../services/categoryService'
import { assistantService } from '../../services/assistantService'

const ICONS = { Construction, Route, Lightbulb, Trash2, Droplets, Waves, CircleDashed, TrafficCone, DoorClosed, Ban, Footprints, MoreHorizontal }
const STEPS = ['Category', 'Details', 'Photos', 'Location', 'Review']

export default function ReportIssue() {
  const { user } = useAuth()
  const { createIssue } = useIssues()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [category, setCategory] = useState('')
  const [categories, setCategories] = useState(CATEGORIES)
  const [images, setImages] = useState([])
  const [location, setLocation] = useState({ lat: null, lng: null, address: '', city: '', state: '' })
  const [locationMethod, setLocationMethod] = useState('map')
  const [submitted, setSubmitted] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [drafting, setDrafting] = useState(false)
  const [assistantDraft, setAssistantDraft] = useState(null)

  useEffect(() => { categoryService.getAll().then((items) => setCategories(items.filter((item) => item.enabled))).catch(() => {}) }, [])

  const { register, handleSubmit, watch, setValue, formState: { errors }, trigger } = useForm({ resolver: zodResolver(issueDetailsSchema) })
  const details = watch()

  async function createAssistantDraft() {
    setDrafting(true)
    try {
      const result = await assistantService.draftIssue({ title: details.title || '', description: details.description || '' })
      setAssistantDraft(result)
    } catch (error) {
      toast.error(error.message || 'AI assistant could not prepare a draft.')
    } finally {
      setDrafting(false)
    }
  }

  function applyAssistantDraft() {
    if (!assistantDraft) return
    setValue('title', assistantDraft.title, { shouldDirty: true, shouldValidate: true })
    setValue('description', assistantDraft.description, { shouldDirty: true, shouldValidate: true })
    setValue('severity', assistantDraft.severity, { shouldDirty: true, shouldValidate: true })
    setCategory(assistantDraft.categoryId)
    setAssistantDraft(null)
    toast.success('AI suggestions applied. Review the report before submitting.')
  }

  async function goNext() {
    if (step === 0 && !category) { toast.error('Please select a category to continue.'); return }
    if (step === 1) {
      const valid = await trigger()
      if (!valid) return
    }
    if (step === 3 && (!location.lat || !location.city)) { toast.error('Please set a location and city to continue.'); return }
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }
  function goBack() { setStep((s) => Math.max(s - 1, 0)) }

  function useCurrentLocation() {
    const city = CITIES[Math.floor(Math.random() * CITIES.length)]
    setLocation({ lat: city.lat, lng: city.lng, address: 'Detected via device GPS (simulated)', city: city.name, state: city.state })
    toast.success(`Location detected: ${city.name}`)
  }

  function handleMapPick(latlng) {
    const nearest = CITIES.reduce((best, c) => {
      const d = Math.hypot(c.lat - latlng.lat, c.lng - latlng.lng)
      return d < best.d ? { c, d } : best
    }, { c: CITIES[0], d: Infinity }).c
    setLocation((prev) => ({ ...prev, lat: latlng.lat, lng: latlng.lng, city: nearest.name, state: nearest.state, address: prev.address || `Pinned location near ${nearest.name}` }))
  }

  async function handleSearchLocation(query) {
    const found = CITIES.find((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    if (found) {
      setLocation({ lat: found.lat, lng: found.lng, address: `Central ${found.name}`, city: found.name, state: found.state })
      toast.success(`Location set to ${found.name}`)
    } else {
      toast.error('Location not found. Try another search or pin on the map.')
    }
  }

  async function onFinalSubmit() {
    setSubmitting(true)
    try {
      const payload = {
        title: details.title,
        description: details.description,
        severity: details.severity,
        category,
        images: images.map((i) => i.url),
        latitude: location.lat,
        longitude: location.lng,
        address: location.address || `Near ${location.city}`,
        city: location.city,
        state: location.state,
      }
      const issue = await createIssue(payload, user)
      setSubmitted(issue)
    } catch (err) {
      toast.error(err.message || 'Failed to submit report.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    const priority = submitted.priority
    return (
      <PublicLayout>
        <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 dark:bg-green-950">
            <PartyPopper className="h-7 w-7 text-green-600" />
          </div>
          <h1 className="mt-6 text-xl font-bold text-slate-900 dark:text-white">Your report has been submitted successfully.</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Thank you for helping improve your community. We'll notify you as it progresses.</p>
          <Card className="mt-6 w-full p-5 text-left">
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between"><dt className="text-slate-400">Report ID</dt><dd className="font-mono font-semibold text-civic-600">{submitted.id}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Category</dt><dd className="font-medium text-slate-700 dark:text-slate-300">{categories.find((c) => c.id === submitted.category)?.name || submitted.category}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Priority</dt><dd><PriorityBadge priority={priority} /></dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Location</dt><dd className="font-medium text-slate-700 dark:text-slate-300">{submitted.city}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">Status</dt><dd><StatusBadge status={submitted.status} /></dd></div>
            </dl>
          </Card>
          <div className="mt-6 flex gap-3">
            <Button onClick={() => navigate(`/issue/${submitted.id}`)}>View Report</Button>
            <Button variant="outline" onClick={() => navigate('/dashboard/reports')}>My Reports</Button>
          </div>
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Report a Civic Issue</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Help your community by reporting a problem in a few simple steps.</p>

        {/* Stepper */}
        <div className="mt-8 flex items-center">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className="flex flex-col items-center">
                <span className={classNames(
                  'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold',
                  i < step ? 'bg-civic-600 text-white' : i === step ? 'border-2 border-civic-600 text-civic-600' : 'border border-slate-300 text-slate-400 dark:border-slate-700'
                )}>
                  {i < step ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span className="mt-1.5 hidden text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={classNames('mx-1.5 h-0.5 flex-1', i < step ? 'bg-civic-600' : 'bg-slate-200 dark:bg-slate-800')} />}
            </React.Fragment>
          ))}
        </div>

        <Card className="mt-8 p-6 sm:p-8">
          {step === 0 && (
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">Select a category</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">What kind of issue are you reporting?</p>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {categories.map((c) => {
                  const Icon = ICONS[c.icon] || MoreHorizontal
                  return (
                    <button key={c.id} onClick={() => setCategory(c.id)} type="button"
                      className={classNames('flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-colors',
                        category === c.id ? 'border-civic-600 bg-civic-50 dark:bg-civic-950/40' : 'border-slate-200 hover:border-civic-300 dark:border-slate-800')}>
                      <Icon className={classNames('h-5 w-5', category === c.id ? 'text-civic-600' : 'text-slate-400')} />
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{c.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-slate-900 dark:text-white">Problem details</h2>
              <Input label="Title" placeholder="e.g. Large pothole on University Road" error={errors.title?.message} {...register('title')} />
              <Textarea label="Description" rows={5} placeholder="Describe the issue, when you noticed it, and why it matters…" error={errors.description?.message} {...register('description')} />
              <Button type="button" variant="outline" icon={Sparkles} loading={drafting} onClick={createAssistantDraft} disabled={drafting || (!details.title?.trim() && !details.description?.trim())}>
                Improve with AI
              </Button>
              {assistantDraft && (
                <div className="space-y-3 rounded-xl border border-civic-200 bg-civic-50/70 p-4 dark:border-civic-900 dark:bg-civic-950/30">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white"><Sparkles className="h-4 w-4 text-civic-600" />Suggested draft — review before applying</div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{assistantDraft.title}</p>
                  <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{assistantDraft.description}</p>
                  <p className="text-xs text-slate-500">Category: {categories.find((item) => item.id === assistantDraft.categoryId)?.name || assistantDraft.categoryId} · Severity: {assistantDraft.severity}</p>
                  <Button type="button" size="sm" onClick={applyAssistantDraft}>Apply suggestions</Button>
                </div>
              )}
              <Select label="Severity" placeholder="Select severity level" error={errors.severity?.message} {...register('severity')}>
                <option value="LOW">Low — minor inconvenience</option>
                <option value="MEDIUM">Medium — noticeable problem</option>
                <option value="HIGH">High — safety concern</option>
                <option value="CRITICAL">Critical — immediate danger</option>
              </Select>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">Add photos</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Photos help authorities assess and prioritize the issue faster.</p>
              <div className="mt-5"><ImageUploader images={images} onChange={setImages} /></div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">Pin the location</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant={locationMethod === 'current' ? 'primary' : 'outline'} icon={Navigation} onClick={() => { setLocationMethod('current'); useCurrentLocation() }}>Use Current Location</Button>
                <Button size="sm" variant={locationMethod === 'map' ? 'primary' : 'outline'} icon={MapPin} onClick={() => setLocationMethod('map')}>Select on Map</Button>
                <Button size="sm" variant={locationMethod === 'search' ? 'primary' : 'outline'} icon={SearchIcon} onClick={() => setLocationMethod('search')}>Search Location</Button>
              </div>

              {locationMethod === 'search' && (
                <div className="mt-4 flex gap-2">
                  <Input placeholder="Search for a city…" onKeyDown={(e) => { if (e.key === 'Enter') handleSearchLocation(e.target.value) }} />
                </div>
              )}

              <div className="mt-4"><LocationPicker lat={location.lat} lng={location.lng} onChange={handleMapPick} /></div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Input label="Landmark / Address" placeholder="e.g. Near City Hospital" value={location.address} onChange={(e) => setLocation((p) => ({ ...p, address: e.target.value }))} />
                <Select label="City" value={location.city} onChange={(e) => {
                  const c = CITIES.find((c) => c.name === e.target.value)
                  setLocation((p) => ({ ...p, city: c.name, state: c.state, lat: c.lat, lng: c.lng }))
                }}>
                  <option value="">Select city</option>
                  {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                </Select>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">Review your report</h2>
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{categories.find((c) => c.id === category)?.name || category}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <p className="text-xs text-slate-400">Title</p>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{details.title}</p>
                  <p className="mt-2 text-xs text-slate-400">Description</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{details.description}</p>
                  <p className="mt-2 text-xs text-slate-400">Severity: <PriorityBadge priority={details.severity} /></p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <p className="text-xs text-slate-400">Location</p>
                  <p className="font-medium text-slate-800 dark:text-slate-200">{location.address}, {location.city}, {location.state}</p>
                </div>
                {images.length > 0 && (
                  <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                    <p className="mb-2 text-xs text-slate-400">Photos ({images.length})</p>
                    <div className="flex gap-2">{images.map((img) => <img key={img.id} src={img.url} alt="" className="h-16 w-16 rounded-lg object-cover" />)}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-between border-t border-slate-100 pt-6 dark:border-slate-800">
            <Button variant="outline" icon={ChevronLeft} onClick={goBack} disabled={step === 0}>Back</Button>
            {step < STEPS.length - 1 ? (
              <Button icon={ChevronRight} iconPosition="right" onClick={goNext}>Continue</Button>
            ) : (
              <Button onClick={onFinalSubmit} loading={submitting}>Submit Report</Button>
            )}
          </div>
        </Card>
      </div>
    </PublicLayout>
  )
}
