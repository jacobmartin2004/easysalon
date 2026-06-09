import { useEffect, useState } from 'react'

import {
  createService,
  deleteService,
  getMyServices,
  updateService,
} from '../api/services.js'
import { Alert } from '../components/Alert.jsx'
import { Button } from '../components/Button.jsx'
import { InputField } from '../components/InputField.jsx'
import { Loader } from '../components/Loader.jsx'
import { ServiceTable } from '../components/ServiceTable.jsx'
import { getErrorMessage } from '../api/client.js'

const emptyForm = {
  name: '',
  price: '',
  duration: '',
}

function ManageServicesPage() {
  const [services, setServices] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingService, setEditingService] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchServices = async () => {
    const data = await getMyServices()
    setServices(data)
  }

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true)
        await fetchServices()
      } catch (loadError) {
        setError(getErrorMessage(loadError, 'Unable to fetch services.'))
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingService(null)
  }

  const handleEdit = (service) => {
    setEditingService(service)
    setForm({
      name: service.name,
      price: String(service.price),
      duration: String(service.duration),
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.name.trim() || !form.price || !form.duration) {
      setError('All service fields are required.')
      return
    }

    try {
      setSaving(true)

      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        duration: Number(form.duration),
      }

      if (editingService) {
        await updateService(editingService._id, payload)
        setSuccess('Service updated successfully.')
      } else {
        await createService(payload)
        setSuccess('Service added successfully.')
      }

      resetForm()
      await fetchServices()
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Unable to save service.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (serviceId) => {
    try {
      setDeletingId(serviceId)
      setError('')
      setSuccess('')
      await deleteService(serviceId)
      setSuccess('Service deleted successfully.')
      await fetchServices()
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, 'Unable to delete service.'))
    } finally {
      setDeletingId('')
    }
  }

  if (loading) {
    return <Loader label="Loading services..." />
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
      <section className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
          Pricing desk
        </p>
        <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
          {editingService ? 'Update service' : 'Add a new service'}
        </h2>
        <p className="mt-3 text-sm text-stone-400">
          Keep your public menu current with accurate rates and durations.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <Alert message={error} />
          <Alert message={success} tone="success" />
          <InputField
            label="Service name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Haircut"
          />
          <InputField
            label="Price"
            name="price"
            type="number"
            min="0"
            value={form.price}
            onChange={handleChange}
            placeholder="399"
          />
          <InputField
            label="Duration in minutes"
            name="duration"
            type="number"
            min="1"
            value={form.duration}
            onChange={handleChange}
            placeholder="30"
          />
          <div className="flex gap-3">
            <Button type="submit" className="flex-1" isLoading={saving}>
              {editingService ? 'Update service' : 'Add service'}
            </Button>
            {editingService ? (
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
          Service library
        </p>
        <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
          Current offerings
        </h2>
        <p className="mt-3 text-sm text-stone-400">
          Edit or remove services whenever your menu shifts.
        </p>
        <div className="mt-6">
          <ServiceTable
            services={services}
            onEdit={handleEdit}
            onDelete={handleDelete}
            actionLoadingId={deletingId}
          />
        </div>
      </section>
    </div>
  )
}

export default ManageServicesPage
