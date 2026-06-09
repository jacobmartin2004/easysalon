import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { Alert } from '../components/Alert.jsx'
import { Button } from '../components/Button.jsx'
import { InputField } from '../components/InputField.jsx'
import { getErrorMessage } from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'

function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const validate = () => {
    const nextErrors = {}

    if (!form.name.trim()) {
      nextErrors.name = 'Name is required.'
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.'
    }

    if (form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = validate()

    setErrors(nextErrors)
    setApiError('')

    if (Object.keys(nextErrors).length) {
      return
    }

    try {
      setLoading(true)
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setApiError(getErrorMessage(error, 'Unable to create account.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl rounded-[36px] border border-white/10 bg-white/6 p-8 shadow-[0_30px_90px_rgba(0,0,0,0.25)] backdrop-blur-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.34em] text-amber-300">
        Create owner account
      </p>
      <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-bold tracking-tight text-white">
        Launch your salon workspace
      </h1>
      <p className="mt-3 text-sm text-stone-400">
        Register once, then create your salon profile, pricing, and queue controls.
      </p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <Alert message={apiError} />
        <InputField
          label="Full name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="Jacob Trader"
        />
        <InputField
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          placeholder="jacob@example.com"
        />
        <InputField
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          placeholder="At least 6 characters"
        />
        <InputField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          placeholder="Re-enter password"
        />
        <Button type="submit" className="w-full" isLoading={loading}>
          Register
        </Button>
      </form>

      <p className="mt-6 text-sm text-stone-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-amber-300">
          Sign in
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage
