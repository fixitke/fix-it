import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import LoadingNote from '../components/LoadingNote'
import { api } from '../lib/api'
import { CATEGORIES, CATEGORY_LABELS, type Category } from '../lib/types'

interface FormState {
  title: string
  description: string
  category: Category | ''
  location: string
  photoUrl: string
}

type Errors = Partial<Record<keyof FormState, string>>

// Same rules as the backend, so people get feedback before the request is sent.
function validate(f: FormState): Errors {
  const e: Errors = {}
  if (f.title.trim().length < 5 || f.title.trim().length > 100)
    e.title = 'Title must be between 5 and 100 characters'
  if (f.description.trim().length < 10 || f.description.trim().length > 1000)
    e.description = 'Description must be between 10 and 1000 characters'
  if (!f.category) e.category = 'Choose a category'
  if (f.location.trim().length < 2 || f.location.trim().length > 200)
    e.location = 'Tell us where this is (2 to 200 characters)'
  if (f.photoUrl.trim() && !/^https?:\/\/\S+$/i.test(f.photoUrl.trim()))
    e.photoUrl = 'Photo link must start with http:// or https://'
  return e
}

export default function NewReportPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<FormState>({
    title: '',
    description: '',
    category: '',
    location: '',
    photoUrl: '',
  })
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [geoMessage, setGeoMessage] = useState<string | null>(null)

  const set = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => setForm((f) => ({ ...f, [key]: e.target.value }))

  function useMyLocation() {
    if (!navigator.geolocation) {
      setGeoMessage('Your browser does not support location.')
      return
    }
    setGeoMessage('Getting your location...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude })
        setGeoMessage('Location added to your report.')
      },
      () => setGeoMessage('Could not get your location. You can still type the place above.'),
    )
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    setServerError(null)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const report = await api.createReport({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category as Category,
        location: form.location.trim(),
        ...(coords ?? {}),
        ...(form.photoUrl.trim() ? { photoUrl: form.photoUrl.trim() } : {}),
      })
      navigate(`/reports/${report.id}`)
    } catch (err) {
      setServerError((err as Error).message)
      setSubmitting(false)
    }
  }

  const field = 'mt-1 block w-full rounded-md border border-line bg-white px-3 py-2'
  const label = 'block text-sm font-semibold'
  const err = (msg?: string) =>
    msg && (
      <p role="alert" className="mt-1 text-sm text-open">
        {msg}
      </p>
    )

  return (
    <div className="max-w-xl">
      <h1 className="font-display font-extrabold text-3xl">Report a problem</h1>
      <p className="mt-2 text-ink/80">No account needed. Be specific so it is easy to find and fix.</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <div>
          <label className={label} htmlFor="title">Title</label>
          <input id="title" className={field} value={form.title} onChange={set('title')}
            placeholder="Burst pipe on Mwito Road" maxLength={100} />
          {err(errors.title)}
        </div>

        <div>
          <label className={label} htmlFor="category">Category</label>
          <select id="category" className={field} value={form.category} onChange={set('category')}>
            <option value="">Choose a category</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </select>
          {err(errors.category)}
        </div>

        <div>
          <label className={label} htmlFor="description">What is happening?</label>
          <textarea id="description" rows={5} className={field} value={form.description}
            onChange={set('description')} maxLength={1000}
            placeholder="Water has been flowing onto the road for two days." />
          <p className="mt-1 text-xs text-ink/60">{form.description.length} / 1000</p>
          {err(errors.description)}
        </div>

        <div>
          <label className={label} htmlFor="location">Where is it?</label>
          <input id="location" className={field} value={form.location} onChange={set('location')}
            placeholder="Kahawa West, near the primary school" maxLength={200} />
          {err(errors.location)}
          <button type="button" onClick={useMyLocation}
            className="mt-2 text-sm font-semibold text-water underline">
            Add my current location
          </button>
          {geoMessage && <p className="mt-1 text-sm text-ink/70">{geoMessage}</p>}
        </div>

        <div>
          <label className={label} htmlFor="photoUrl">Photo link (optional)</label>
          <input id="photoUrl" className={field} value={form.photoUrl} onChange={set('photoUrl')}
            placeholder="https://..." inputMode="url" />
          {err(errors.photoUrl)}
        </div>

        {serverError && (
          <p role="alert" className="rounded-md border border-open/30 bg-open/10 p-4 text-open">
            {serverError}
          </p>
        )}

        {submitting && <LoadingNote label="Submitting your report..." />}

        <button type="submit" disabled={submitting}
          className="rounded-md bg-ink px-5 py-3 font-semibold text-paper disabled:opacity-50">
          {submitting ? 'Submitting...' : 'Submit report'}
        </button>
      </form>
    </div>
  )
}
