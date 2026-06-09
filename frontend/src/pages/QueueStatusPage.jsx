import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import { getQueueBySalonId } from '../api/queues.js'
import { getSalonById } from '../api/salons.js'
import { Alert } from '../components/Alert.jsx'
import { Loader } from '../components/Loader.jsx'
import { QueueTable } from '../components/QueueTable.jsx'
import { StatCard } from '../components/StatCard.jsx'
import { getErrorMessage } from '../api/client.js'

function QueueStatusPage() {
  const { salonId } = useParams()
  const [salon, setSalon] = useState(null)
  const [queue, setQueue] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchQueue = useCallback(async () => {
    const [salonResponse, queueResponse] = await Promise.all([
      getSalonById(salonId),
      getQueueBySalonId(salonId),
    ])

    setSalon(salonResponse)
    setQueue(queueResponse.queue)
    setSummary(queueResponse.summary)
  }, [salonId])

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        setError('')
        await fetchQueue()
      } catch (fetchError) {
        setError(getErrorMessage(fetchError, 'Unable to load queue status.'))
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [fetchQueue])

  if (loading) {
    return <Loader label="Loading live queue..." />
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[36px] border border-white/10 bg-white/6 p-8 backdrop-blur-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.34em] text-amber-300">
          Queue status
        </p>
        <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-bold tracking-tight text-white md:text-5xl">
          {salon ? `${salon.salonName} queue` : 'Queue'}
        </h1>
        <p className="mt-3 text-sm text-stone-400">
          Public users can view the queue live. Only authorized salon owners can update it.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Waiting" value={summary?.waitingCount ?? 0} accent="bg-sky-400/80" />
        <StatCard
          label="In progress"
          value={summary?.inProgressCount ?? 0}
          accent="bg-violet-400/80"
        />
        <StatCard
          label="Active total"
          value={summary?.totalActiveCount ?? 0}
          accent="bg-amber-400/80"
        />
      </section>

      <section className="rounded-[32px] border border-white/10 bg-black/20 p-6 backdrop-blur-xl">
        <Alert message={error} />
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
          Live queue
        </p>
        <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
          Current walk-ins
        </h2>
        <p className="mt-3 text-sm text-stone-400">
          Only waiting and in-progress customers are shown here.
        </p>
        <div className="mt-6">
          <QueueTable queue={queue} />
        </div>
      </section>
    </div>
  )
}

export default QueueStatusPage
