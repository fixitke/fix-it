import { useEffect, useState } from 'react'

// Mounted only while something is loading. If it takes more than a few seconds,
// explain why: the free hosting server sleeps after 15 minutes without visitors.
export default function LoadingNote({ label }: { label: string }) {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div role="status" className="mt-6 text-ink/70">
      <p>{label}</p>
      {slow && (
        <p className="mt-1 text-sm">
          The server is waking up after a quiet spell. The first load can take up to a minute,
          then everything is fast.
        </p>
      )}
    </div>
  )
}
