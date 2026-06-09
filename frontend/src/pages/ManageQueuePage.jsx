import { useEffect, useState } from 'react'

import {
  addWalkIns,
  getQueueBySalonId,
  removeLatestWaitingCustomerWithBarber,
} from '../api/queues.js'
import { getMySalon, updateSalon } from '../api/salons.js'
import { Alert } from '../components/Alert.jsx'
import { Button } from '../components/Button.jsx'
import { InputField } from '../components/InputField.jsx'
import { Loader } from '../components/Loader.jsx'
import { QueueTable } from '../components/QueueTable.jsx'
import { StatCard } from '../components/StatCard.jsx'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { getErrorMessage } from '../api/client.js'

function ManageQueuePage() {
  const [salon, setSalon] = useState(null)
  const [queue, setQueue] = useState([])
  const [summary, setSummary] = useState(null)
  const [bulkCount, setBulkCount] = useState('1')
  const [selectedBarber, setSelectedBarber] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [actionLoadingId, setActionLoadingId] = useState('')
  const [barberSaving, setBarberSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchQueue = async () => {
    const ownerSalon = await getMySalon()
    const queueData = await getQueueBySalonId(ownerSalon._id)
    setSalon(ownerSalon)
    setSelectedBarber((current) => current || ownerSalon.barberNames?.[0] || '')
    setQueue(queueData.queue)
    setSummary(queueData.summary)
  }

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        await fetchQueue()
      } catch (loadError) {
        setError(getErrorMessage(loadError, 'Unable to load queue manager.'))
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const handleAddWalkIns = async (count) => {
    if (!selectedBarber) {
      setError('Select a barber before updating the waiting count.')
      return
    }

    try {
      setSubmitting(true)
      setError('')
      setSuccess('')
      const data = await addWalkIns({
        count,
        barberName: selectedBarber,
      })
      setSuccess(`${data.addedCount} waiting ${data.addedCount === 1 ? 'person' : 'people'} added.`)
      await fetchQueue()
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'Unable to increase waiting count.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuickAdd = async () => {
    await handleAddWalkIns(1)
  }

  const handleBulkSubmit = async (event) => {
    event.preventDefault()

    if (!bulkCount || Number(bulkCount) < 1) {
      setError('Enter a valid count greater than 0.')
      return
    }

    await handleAddWalkIns(Number(bulkCount))
  }

  const handleQuickRemove = async () => {
    if (!selectedBarber) {
      setError('Select a barber before updating the waiting count.')
      return
    }

    try {
      setActionLoadingId('decrease')
      setError('')
      setSuccess('')
      await removeLatestWaitingCustomerWithBarber(selectedBarber)
      setSuccess('Waiting count decreased by 1.')
      await fetchQueue()
    } catch (actionError) {
      setError(getErrorMessage(actionError, 'Unable to decrease waiting count.'))
    } finally {
      setActionLoadingId('')
    }
  }

  const updateBarberCount = async (nextCount) => {
    if (!salon || nextCount < 1) {
      return
    }

    try {
      setBarberSaving(true)
      setError('')
      setSuccess('')
      await updateSalon({
        salonName: salon.salonName,
        phone: salon.phone,
        address: salon.address,
        pincode: salon.pincode,
        state: salon.state,
        district: salon.district,
        localArea: salon.localArea,
        status: salon.status,
        availableBarbers: nextCount,
        barberNames: salon.barberNames,
      })
      setSalon((current) => ({ ...current, availableBarbers: nextCount }))
      setSuccess(`Available barbers updated to ${nextCount}.`)
    } catch (actionError) {
      setError(getErrorMessage(actionError, 'Unable to update available barbers.'))
    } finally {
      setBarberSaving(false)
    }
  }

  const updateShopStatus = async (nextStatus) => {
    if (!salon || nextStatus === salon.status) {
      return
    }

    try {
      setBarberSaving(true)
      setError('')
      setSuccess('')
      await updateSalon({
        salonName: salon.salonName,
        phone: salon.phone,
        address: salon.address,
        pincode: salon.pincode,
        state: salon.state,
        district: salon.district,
        localArea: salon.localArea,
        status: nextStatus,
        availableBarbers: salon.availableBarbers,
        barberNames: salon.barberNames,
      })
      setSalon((current) => ({ ...current, status: nextStatus }))
      setSuccess(`Shop status updated to ${nextStatus}.`)
    } catch (actionError) {
      setError(getErrorMessage(actionError, 'Unable to update shop status.'))
    } finally {
      setBarberSaving(false)
    }
  }

  if (loading) {
    return <Loader label="Loading queue manager..." />
  }

  return (
    <div className="space-y-6">
      <Alert message={error} />
      <Alert message={success} tone="success" />

      <section className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
              Shop control
            </p>
            <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
              {salon?.salonName}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StatusBadge status={salon?.status} />
              <span className="text-sm text-stone-400">
                Update the shop status quickly before changing queue activity.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {['OPEN', 'BUSY', 'CLOSED'].map((status) => (
              <Button
                key={status}
                type="button"
                variant={salon?.status === status ? 'primary' : 'secondary'}
                onClick={() => updateShopStatus(status)}
                isLoading={barberSaving && salon?.status !== status}
              >
                {status}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Waiting" value={summary?.waitingCount ?? 0} accent="bg-sky-400/80" />
        <StatCard
          label="In progress"
          value={summary?.inProgressCount ?? 0}
          accent="bg-violet-400/80"
        />
        <StatCard
          label="Available barbers"
          value={salon?.availableBarbers ?? 1}
          accent="bg-emerald-400/80"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
            Quick controls
          </p>
          <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
            Waiting count manager
          </h2>
          <p className="mt-3 text-sm text-stone-400">
            Use the `+` and `-` buttons for quick updates, or type a number when several people arrive at once.
          </p>
          <div className="mt-6">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-stone-200">Working barber</span>
              <select
                value={selectedBarber}
                onChange={(event) => setSelectedBarber(event.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300 focus:bg-white/10"
              >
                {(salon?.barberNames || []).map((barberName) => (
                  <option key={barberName} value={barberName}>
                    {barberName}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-6 rounded-[28px] border border-white/10 bg-black/20 p-5">
            <p className="text-sm text-stone-400">Current waiting count</p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <Button
                type="button"
                variant="secondary"
                className="h-14 w-14 rounded-full px-0 text-2xl"
                onClick={handleQuickRemove}
                isLoading={actionLoadingId === 'decrease'}
              >
                -
              </Button>
              <div className="text-center">
                <p className="text-5xl font-black tracking-tight text-white">
                  {summary?.waitingCount ?? 0}
                </p>
                <p className="mt-2 text-sm text-stone-400">people waiting</p>
              </div>
              <Button
                type="button"
                className="h-14 w-14 rounded-full px-0 text-2xl"
                onClick={handleQuickAdd}
                isLoading={submitting}
              >
                +
              </Button>
            </div>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleBulkSubmit}>
            <InputField
              label="Add more people at once"
              type="number"
              min="1"
              value={bulkCount}
              onChange={(event) => setBulkCount(event.target.value)}
              placeholder="5"
              hint="Use this textbox when multiple people arrive together."
            />
            <Button type="submit" className="w-full" isLoading={submitting}>
              Add bulk waiting count
            </Button>
          </form>

          <div className="mt-8 rounded-[28px] border border-white/10 bg-black/20 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-stone-400">Available barbers</p>
                <div className="mt-3 flex items-center gap-3">
                  <p className="text-3xl font-bold text-white">{salon?.availableBarbers ?? 1}</p>
                  <StatusBadge status={salon?.status} />
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  className="h-12 w-12 rounded-full px-0 text-xl"
                  onClick={() => updateBarberCount((salon?.availableBarbers ?? 1) - 1)}
                  disabled={(salon?.availableBarbers ?? 1) <= 1}
                  isLoading={barberSaving}
                >
                  -
                </Button>
                <Button
                  type="button"
                  className="h-12 w-12 rounded-full px-0 text-xl"
                  onClick={() => updateBarberCount((salon?.availableBarbers ?? 1) + 1)}
                  isLoading={barberSaving}
                >
                  +
                </Button>
              </div>
            </div>
          </div>

        </div>

        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
            Queue overview
          </p>
          <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
            Recent tokens
          </h2>
          <p className="mt-3 text-sm text-stone-400">
            You no longer need to manage every person manually, but the latest queue entries are still visible here.
          </p>
          <div className="mt-6">
            <QueueTable queue={queue} />
          </div>
        </div>
      </section>
    </div>
  )
}

export default ManageQueuePage
