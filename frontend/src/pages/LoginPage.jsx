import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { Alert } from '../components/Alert.jsx'
import { Button } from '../components/Button.jsx'
import { InputField } from '../components/InputField.jsx'
import { getErrorMessage } from '../api/client.js'
import { useAuth } from '../hooks/useAuth.js'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const validate = () => {
    const nextErrors = {}

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.'
    }

    if (!form.password.trim()) {
      nextErrors.password = 'Password is required.'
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
      await login(form)
      const destination = location.state?.from?.pathname || '/dashboard'
      navigate(destination, { replace: true })
    } catch (error) {
      setApiError(getErrorMessage(error, 'Unable to sign in.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg rounded-[36px] border border-white/10 bg-white/6 p-8 shadow-[0_30px_90px_rgba(0,0,0,0.25)] backdrop-blur-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.34em] text-amber-300">
        Owner login
      </p>
      <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-bold tracking-tight text-white">
        Welcome back
      </h1>
      <p className="mt-3 text-sm text-stone-400">
        Sign in to manage queue flow, services, and salon details.
      </p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <Alert message={apiError} />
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
          placeholder="Enter your password"
        />
        <Button type="submit" className="w-full" isLoading={loading}>
          Login
        </Button>
      </form>

      <p className="mt-6 text-sm text-stone-400">
        Need an account?{' '}
        <Link to="/register" className="font-semibold text-amber-300">
          Register here
        </Link>
      </p>
    </div>
  )
}

export default LoginPage
