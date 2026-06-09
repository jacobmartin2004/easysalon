import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { getQueueActivityHistory, getQueueBySalonId } from '../api/queues.js'
import { getMySalon } from '../api/salons.js'
import { getMyServices } from '../api/services.js'
import { Alert } from '../components/Alert.jsx'
import { Button } from '../components/Button.jsx'
import { EmptyState } from '../components/EmptyState.jsx'
import { Loader } from '../components/Loader.jsx'
import { QueueTable } from '../components/QueueTable.jsx'
import { SectionHeading } from '../components/SectionHeading.jsx'
import { StatCard } from '../components/StatCard.jsx'
import { getErrorMessage } from '../api/client.js'

function DashboardPage() {
  const [salon, setSalon] = useState(null)
  const [services, setServices] = useState([])
  const [queue, setQueue] = useState([])
  const [summary, setSummary] = useState(null)
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const salonData = await getMySalon()
        setSalon(salonData)

        const [servicesData, queueData, activityData] = await Promise.all([
          getMyServices(),
          getQueueBySalonId(salonData._id),
          getQueueActivityHistory(),
        ])

        setServices(servicesData)
        setQueue(queueData.queue)
        setSummary(queueData.summary)
        setActivities(activityData.activities)
      } catch (loadError) {
        setError(getErrorMessage(loadError, 'Unable to load dashboard.'))
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  if (loading) {
    return <Loader label="Loading dashboard..." />
  }

  if (error && !salon) {
    return (
      <div className="space-y-5">
        <Alert message={error} />
        <EmptyState
          title="Start by creating your salon profile"
          description="Your dashboard unlocks once the salon details are saved."
          action={
            <Link to="/dashboard/profile">
              <Button>Create salon profile</Button>
            </Link>
          }
        />
      </div>
    )
  }

  const groupedActivities = activities.reduce((accumulator, activity) => {
    if (!accumulator[activity.activityDate]) {
      accumulator[activity.activityDate] = [];
    }

    accumulator[activity.activityDate].push(activity);
    return accumulator;
  }, {});

  return (
    <div className="space-y-6">
      <Alert message={error} />

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Salon status" value={salon?.status || 'OPEN'} accent="bg-amber-400/80" />
        <StatCard
          label="Active services"
          value={services.length}
          accent="bg-emerald-400/80"
        />
        <StatCard
          label="Waiting customers"
          value={summary?.waitingCount ?? 0}
          accent="bg-sky-400/80"
        />
        <StatCard
          label="In progress"
          value={summary?.inProgressCount ?? 0}
          accent="bg-violet-400/80"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
          <SectionHeading
            eyebrow="Live queue"
            title="Today’s customer flow"
            description="A quick read on who is waiting and who is currently being served."
            action={null}
          />
          <div className="mt-6">
            <QueueTable queue={queue.slice(0, 5)} />
          </div>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
          <SectionHeading
            eyebrow="Salon snapshot"
            title={salon?.salonName || 'Your salon'}
            description={salon?.address}
            action={
              <Link to="/dashboard/profile">
                <Button variant="secondary">Edit profile</Button>
              </Link>
            }
          />
          <div className="mt-8 space-y-4 text-sm text-stone-300">
            <div className="rounded-3xl bg-black/20 p-4">
              <p className="text-stone-400">Phone</p>
              <p className="mt-2 text-lg font-semibold text-white">{salon?.phone}</p>
            </div>
            <div className="rounded-3xl bg-black/20 p-4">
              <p className="text-stone-400">Available barbers</p>
              <p className="mt-2 text-lg font-semibold text-white">
                {salon?.availableBarbers ?? 1}
              </p>
            </div>
            <div className="rounded-3xl bg-black/20 p-4">
              <p className="text-stone-400">Service count</p>
              <p className="mt-2 text-lg font-semibold text-white">{services.length}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
        <SectionHeading
          eyebrow="Date-wise activity"
          title="Queue actions by barber"
          description="Track who increased or decreased waiting count, grouped by date."
        />
        <div className="mt-6 space-y-5">
          {Object.keys(groupedActivities).length === 0 ? (
            <EmptyState
              title="No activity yet"
              description="Queue activity will appear here once barbers start updating the waiting count."
            />
          ) : null}

          {Object.entries(groupedActivities).map(([activityDate, dayActivities]) => (
            <div key={activityDate} className="rounded-[28px] border border-white/10 bg-black/20 p-5">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-lg font-semibold text-white">{activityDate}</h3>
                <p className="text-sm text-stone-400">{dayActivities.length} actions</p>
              </div>

              <div className="mt-4 space-y-3">
                {dayActivities.map((activity) => (
                  <div
                    key={activity._id}
                    className="flex flex-col gap-2 rounded-2xl border border-white/8 bg-white/6 px-4 py-3 text-sm text-stone-200 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="font-medium text-white">{activity.barberName}</p>
                      <p className="mt-1 text-stone-400">
                        {activity.actionType.replaceAll('_', ' ')} • Count: {activity.count}
                      </p>
                    </div>
                    <div className="text-sm text-stone-300">
                      Waiting after action: {activity.waitingCountAfterAction}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default DashboardPage
