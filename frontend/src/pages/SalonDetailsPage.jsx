import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { getQueueBySalonId } from '../api/queues.js'
import { getSalonById } from '../api/salons.js'
import { getSalonServices } from '../api/services.js'
import { Alert } from '../components/Alert.jsx'
import { Button } from '../components/Button.jsx'
import { EmptyState } from '../components/EmptyState.jsx'
import { Loader } from '../components/Loader.jsx'
import { StatCard } from '../components/StatCard.jsx'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { getErrorMessage } from '../api/client.js'

function SalonDetailsPage() {
  const { salonId } = useParams()
  const [salon, setSalon] = useState(null)
  const [services, setServices] = useState([])
  const [queueSummary, setQueueSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchSalon = async () => {
      try {
        setLoading(true)
        setError('')

        const [salonResponse, servicesResponse, queueResponse] = await Promise.all([
          getSalonById(salonId),
          getSalonServices(salonId),
          getQueueBySalonId(salonId),
        ])

        setSalon(salonResponse)
        setServices(servicesResponse)
        setQueueSummary(queueResponse.summary)
      } catch (fetchError) {
        setError(getErrorMessage(fetchError, 'Unable to load salon details.'))
      } finally {
        setLoading(false)
      }
    }

    fetchSalon()
  }, [salonId])

  if (loading) {
    return <Loader label="Loading salon details..." />
  }

  return (
    <div className="space-y-8">
      <Alert message={error} />

      {salon ? (
        <>
          <section className="rounded-[36px] border border-white/10 bg-white/6 p-8 backdrop-blur-xl md:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.34em] text-amber-300">
                  Public salon page
                </p>
                <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-bold tracking-tight text-white md:text-5xl">
                  {salon.salonName}
                </h1>
                <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-stone-300">
                  <span>{salon.phone}</span>
                  <span>{salon.address}</span>
                  <span>
                    {salon.localArea}, {salon.district}, {salon.state} - {salon.pincode}
                  </span>
                  <StatusBadge status={salon.status} />
                </div>
              </div>
              <Link to={`/queue/${salonId}`}>
                <Button>Open live queue</Button>
              </Link>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-3">
            <StatCard
              label="Waiting now"
              value={queueSummary?.waitingCount ?? 0}
              accent="bg-sky-400/80"
            />
            <StatCard
              label="In progress"
              value={queueSummary?.inProgressCount ?? 0}
              accent="bg-violet-400/80"
            />
            <StatCard
              label="Available barbers"
              value={salon.availableBarbers ?? 1}
              accent="bg-amber-400/80"
            />
          </section>

          <section className="rounded-[32px] border border-white/10 bg-black/20 p-6 backdrop-blur-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
              Services
            </p>
            <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
              Current menu
            </h2>
            <p className="mt-3 text-sm text-stone-400">
              Transparent pricing and durations help customers decide quickly.
            </p>
            {salon.barberNames?.length ? (
              <div className="mt-5 flex flex-wrap gap-3">
                {salon.barberNames.map((barberName) => (
                  <span
                    key={barberName}
                    className="rounded-full bg-white/8 px-3 py-2 text-sm text-stone-200"
                  >
                    {barberName}
                  </span>
                ))}
              </div>
            ) : null}
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {services.length ? (
                services.map((service) => (
                  <div
                    key={service._id}
                    className="rounded-[28px] border border-white/10 bg-white/6 p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{service.name}</h3>
                        <p className="mt-2 text-sm text-stone-400">
                          Estimated time: {service.duration} minutes
                        </p>
                      </div>
                      <span className="rounded-full bg-amber-400/15 px-3 py-1 text-sm font-semibold text-amber-100">
                        Rs. {service.price}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyState
                  title="No public services yet"
                  description="This salon has not added services to the menu yet."
                />
              )}
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}

export default SalonDetailsPage
