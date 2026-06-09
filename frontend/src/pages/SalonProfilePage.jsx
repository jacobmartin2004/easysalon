import { useEffect, useState } from 'react'

import { lookupPincode } from '../api/location.js'
import { createSalon, getMySalon, updateSalon } from '../api/salons.js'
import { Alert } from '../components/Alert.jsx'
import { Button } from '../components/Button.jsx'
import { InputField } from '../components/InputField.jsx'
import { Loader } from '../components/Loader.jsx'
import { getErrorMessage } from '../api/client.js'

const emptyForm = {
  salonName: '',
  phone: '',
  address: '',
  pincode: '',
  state: '',
  district: '',
  localArea: '',
  status: 'OPEN',
  availableBarbers: '1',
  barberNames: [''],
}

function SalonProfilePage() {
  const [form, setForm] = useState(emptyForm)
  const [existingSalon, setExistingSalon] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [postOfficeOptions, setPostOfficeOptions] = useState([])

  useEffect(() => {
    const loadSalon = async () => {
      try {
        setLoading(true)
        const salon = await getMySalon()
        setExistingSalon(true)
        setForm({
          salonName: salon.salonName,
          phone: salon.phone,
          address: salon.address,
          pincode: salon.pincode || '',
          state: salon.state || '',
          district: salon.district || '',
          localArea: salon.localArea || '',
          status: salon.status,
          availableBarbers: String(salon.availableBarbers || 1),
          barberNames: salon.barberNames?.length ? salon.barberNames : [''],
        })
      } catch {
        setExistingSalon(false)
      } finally {
        setLoading(false)
      }
    }

    loadSalon()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleBarberChange = (index, value) => {
    setForm((current) => ({
      ...current,
      barberNames: current.barberNames.map((name, currentIndex) =>
        currentIndex === index ? value : name
      ),
    }))
  }

  const addBarberField = () => {
    setForm((current) => ({
      ...current,
      barberNames: [...current.barberNames, ''],
    }))
  }

  const removeBarberField = (index) => {
    setForm((current) => {
      const nextBarbers = current.barberNames.filter((_, currentIndex) => currentIndex !== index)

      return {
        ...current,
        barberNames: nextBarbers.length ? nextBarbers : [''],
      }
    })
  }

  const handlePincodeLookup = async () => {
    if (!/^\d{6}$/.test(form.pincode)) {
      setError('Enter a valid 6-digit pincode first.')
      return
    }

    try {
      setLookupLoading(true)
      setError('')
      const postOffices = await lookupPincode(form.pincode)
      setPostOfficeOptions(postOffices)

      const primaryOffice = postOffices[0]
      setForm((current) => ({
        ...current,
        state: primaryOffice.State || '',
        district: primaryOffice.District || '',
        localArea: primaryOffice.Name || '',
      }))
    } catch (lookupError) {
      setError(getErrorMessage(lookupError, 'Unable to fetch pincode details.'))
    } finally {
      setLookupLoading(false)
    }
  }

  const handlePostOfficeSelect = (event) => {
    const selectedOffice = postOfficeOptions.find((office) => office.Name === event.target.value)

    if (!selectedOffice) {
      return
    }

    setForm((current) => ({
      ...current,
      localArea: selectedOffice.Name || '',
      district: selectedOffice.District || '',
      state: selectedOffice.State || '',
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (
      !form.salonName.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.pincode.trim() ||
      !form.state.trim() ||
      !form.district.trim() ||
      !form.localArea.trim()
    ) {
      setError('Salon name, phone, address, pincode, state, district, and local area are required.')
      return
    }

    if (!form.availableBarbers || Number(form.availableBarbers) < 1) {
      setError('Available barbers must be at least 1.')
      return
    }

    const normalizedBarberNames = form.barberNames.map((name) => name.trim()).filter(Boolean)

    if (!normalizedBarberNames.length) {
      setError('Add at least one barber name.')
      return
    }

    if (Number(form.availableBarbers) > normalizedBarberNames.length) {
      setError('Available barbers cannot be more than the number of barber names.')
      return
    }

    try {
      setSaving(true)
      const payload = {
        ...form,
        barberNames: normalizedBarberNames,
      }

      if (existingSalon) {
        await updateSalon(payload)
        setSuccess('Salon profile updated successfully.')
      } else {
        await createSalon(payload)
        setExistingSalon(true)
        setSuccess('Salon profile created successfully.')
      }
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Unable to save salon profile.'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <Loader label="Loading salon profile..." />
  }

  return (
    <div className="max-w-4xl rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-amber-300">
        Salon profile
      </p>
      <h2 className="mt-3 font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-white">
        {existingSalon ? 'Edit salon details' : 'Create your salon profile'}
      </h2>
      <p className="mt-3 text-sm text-stone-400">
        This information powers your public page and owner dashboard.
      </p>

      <form className="mt-8 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
        <div className="md:col-span-2">
          <Alert message={error} />
          <Alert message={success} tone="success" />
        </div>
        <InputField
          label="Salon name"
          name="salonName"
          value={form.salonName}
          onChange={handleChange}
          placeholder="EasySalon Downtown"
        />
        <InputField
          label="Phone"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="+91 9999999999"
        />
        <InputField
          label="Address"
          name="address"
          textarea
          className="md:col-span-2"
          value={form.address}
          onChange={handleChange}
          placeholder="MG Road, Bengaluru"
        />
        <div className="grid gap-4 md:col-span-2 md:grid-cols-[1fr_auto]">
          <InputField
            label="Pincode"
            name="pincode"
            value={form.pincode}
            onChange={handleChange}
            placeholder="560001"
          />
          <Button
            type="button"
            className="md:self-end"
            variant="secondary"
            onClick={handlePincodeLookup}
            isLoading={lookupLoading}
          >
            Fetch location
          </Button>
        </div>
        <InputField
          label="State"
          name="state"
          value={form.state}
          onChange={handleChange}
          placeholder="Karnataka"
        />
        <InputField
          label="District"
          name="district"
          value={form.district}
          onChange={handleChange}
          placeholder="Bengaluru"
        />
        {postOfficeOptions.length ? (
          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm font-medium text-stone-200">Local area</span>
            <select
              value={form.localArea}
              onChange={handlePostOfficeSelect}
              className="w-full rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300 focus:bg-white/10"
            >
              {postOfficeOptions.map((office) => (
                <option key={`${office.Name}-${office.Pincode}`} value={office.Name}>
                  {office.Name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <InputField
            label="Local area"
            name="localArea"
            className="md:col-span-2"
            value={form.localArea}
            onChange={handleChange}
            placeholder="Shivaji Nagar"
          />
        )}
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-stone-200">Status</span>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-sm text-stone-100 outline-none transition focus:border-amber-300 focus:bg-white/10"
          >
            <option value="OPEN">OPEN</option>
            <option value="BUSY">BUSY</option>
            <option value="CLOSED">CLOSED</option>
          </select>
        </label>
        <InputField
          label="Available barbers"
          name="availableBarbers"
          type="number"
          min="1"
          value={form.availableBarbers}
          onChange={handleChange}
          placeholder="1"
        />
        <div className="md:col-span-2">
          <div className="mb-2 flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-stone-200">Barber names</span>
            <Button type="button" variant="secondary" onClick={addBarberField}>
              Add barber
            </Button>
          </div>
          <div className="space-y-3">
            {form.barberNames.map((barberName, index) => (
              <div key={`barber-${index}`} className="flex gap-3">
                <InputField
                  className="flex-1"
                  label={`Barber ${index + 1}`}
                  value={barberName}
                  onChange={(event) => handleBarberChange(index, event.target.value)}
                  placeholder="Barber name"
                />
                <Button
                  type="button"
                  variant="ghost"
                  className="self-end"
                  onClick={() => removeBarberField(index)}
                  disabled={form.barberNames.length === 1}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </div>
        <div className="md:col-span-2">
          <Button type="submit" className="w-full md:w-auto" isLoading={saving}>
            {existingSalon ? 'Save changes' : 'Create salon'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default SalonProfilePage
