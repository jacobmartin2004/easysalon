import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { searchSalons } from '../api/salons.js'
import { Alert } from '../components/Alert.jsx'
import { Button } from '../components/Button.jsx'
import { EmptyState } from '../components/EmptyState.jsx'
import { Loader } from '../components/Loader.jsx'
import { StatusBadge } from '../components/StatusBadge.jsx'
import { getErrorMessage } from '../api/client.js'

function HomePage() {
  const navigate = useNavigate()
  const searchBoxRef = useRef(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const [suggestionLoading, setSuggestionLoading] = useState(false)
  const [error, setError] = useState('')

  const quickSearches = ['Chennai', '560001', 'Coimbatore', 'Anna Nagar', 'Bridal Studio']

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      return
    }

    const timer = setTimeout(async () => {
      try {
        setSuggestionLoading(true)
        const salons = await searchSalons(searchQuery.trim())
        setSuggestions(salons.slice(0, 6))
      } catch {
        setSuggestions([])
      } finally {
        setSuggestionLoading(false)
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [searchQuery])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!searchBoxRef.current?.contains(event.target)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = async (event) => {
    event.preventDefault()

    if (!searchQuery.trim()) {
      setError('Enter a shop name, pincode, district, or local area.')
      return
    }

    try {
      setLoading(true)
      setError('')
      setShowSuggestions(false)
      const salons = await searchSalons(searchQuery.trim())
      setResults(salons)
    } catch (searchError) {
      setError(getErrorMessage(searchError, 'Unable to search salons right now.'))
    } finally {
      setLoading(false)
    }
  }

  const handleSuggestionSelect = async (value) => {
    setSearchQuery(value)
    setShowSuggestions(false)

    try {
      setLoading(true)
      setError('')
      const salons = await searchSalons(value)
      setResults(salons)
    } catch (searchError) {
      setError(getErrorMessage(searchError, 'Unable to search salons right now.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-[42px] border border-white/10 bg-[linear-gradient(120deg,rgba(19,15,16,0.72),rgba(19,15,16,0.32)),url('https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1800&q=80')] bg-cover bg-center shadow-[0_45px_140px_rgba(0,0,0,0.38)]">
        <div className="bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12),transparent_26%),linear-gradient(180deg,rgba(8,15,28,0.12),rgba(8,8,8,0.5))] px-6 py-8 backdrop-blur-[3px] md:px-10 md:py-10 lg:px-14 lg:py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[24px] border border-white/20 bg-white/12 text-3xl font-black text-white shadow-[0_18px_40px_rgba(0,0,0,0.22)]">
                E
              </div>
              <div>
                <p className="font-['Space_Grotesk'] text-2xl font-bold tracking-tight text-white md:text-3xl">
                  EASY SALON
                </p>
                <p className="text-xs uppercase tracking-[0.3em] text-stone-300">
                  Search nearby salons
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Link to="/register" className="hidden md:inline-flex">
                <Button variant="ghost">List your salon</Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary">Login</Button>
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-10 max-w-5xl">
            <div className="mx-auto max-w-3xl text-center">
              <div className="inline-flex rounded-full border border-white/14 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-amber-200 backdrop-blur">
                Discover Salons Effortlessly
              </div>
              <h1 className="mt-6 font-['Space_Grotesk'] text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">
                Search by salon name, pincode, district, or local area
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base text-stone-200 md:text-lg">
                A polished public landing page for customers to discover salons, compare
                locations, and open live public queue views with zero friction.
              </p>
            </div>

            <form className="mx-auto mt-8 max-w-5xl" onSubmit={handleSearch}>
              <Alert message={error} />
              <div
                ref={searchBoxRef}
                className="relative mt-4 overflow-visible rounded-[32px] border border-white/18 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.28)]"
              >
                <div className="flex flex-col md:flex-row">
                  <div className="flex-1 px-5 py-4 text-left">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
                      Search salons
                    </p>
                    <input
                      value={searchQuery}
                      onFocus={() => setShowSuggestions(true)}
                      onChange={(event) => {
                        const nextValue = event.target.value
                        setSearchQuery(nextValue)
                        if (nextValue.trim().length < 2) {
                          setSuggestions([])
                        }
                        setShowSuggestions(true)
                      }}
                      placeholder="Salon name, pincode, district, or local area"
                      className="mt-2 w-full border-0 bg-transparent text-base font-medium text-stone-900 outline-none placeholder:text-stone-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center rounded-b-[30px] bg-[#101828] px-8 py-5 text-base font-semibold text-white transition hover:bg-[#1b2538] disabled:cursor-not-allowed disabled:opacity-60 md:rounded-b-none md:rounded-r-[30px]"
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </button>
                </div>

                {showSuggestions && (searchQuery.trim().length >= 2 || suggestionLoading) ? (
                  <div className="absolute left-4 right-4 top-[calc(100%-2px)] z-20 rounded-[24px] border border-stone-200 bg-white p-3 shadow-[0_20px_45px_rgba(0,0,0,0.16)] md:left-5 md:right-40">
                    <div className="mb-2 flex items-center justify-between px-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                        Suggestions
                      </p>
                      {suggestionLoading ? (
                        <span className="text-xs text-stone-400">Loading...</span>
                      ) : null}
                    </div>

                    <div className="space-y-1">
                      {!suggestionLoading && suggestions.length === 0 ? (
                        <div className="rounded-2xl px-4 py-3 text-sm text-stone-500">
                          No suggestions yet.
                        </div>
                      ) : null}

                      {suggestions.map((salon) => (
                        <button
                          key={salon._id}
                          type="button"
                          onClick={() => handleSuggestionSelect(salon.salonName)}
                          className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition hover:bg-stone-100"
                        >
                          <div>
                            <p className="font-medium text-stone-900">{salon.salonName}</p>
                            <p className="mt-1 text-sm text-stone-500">
                              {salon.localArea}, {salon.district}
                            </p>
                          </div>
                          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
                            {salon.pincode}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </form>

            <div className="mt-14 flex flex-wrap justify-center gap-3">
              {quickSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleSuggestionSelect(item)}
                  className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-stone-100 transition hover:bg-white/16"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[34px] border border-white/10 bg-white/6 p-6 backdrop-blur-xl md:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-amber-300">
              Results
            </p>
            <h2 className="mt-2 font-['Space_Grotesk'] text-2xl font-bold tracking-tight text-white md:text-3xl">
              Matching salons
            </h2>
          </div>
          <div className="text-sm text-stone-400">
            {results.length ? `${results.length} found` : 'Search to explore'}
          </div>
        </div>

        {loading ? (
          <div className="mt-6">
            <Loader label="Searching salons..." />
          </div>
        ) : null}

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {!results.length && !loading ? (
            <div className="md:col-span-2 xl:col-span-3">
              <EmptyState
                title="Start with a location or salon name"
                description="Try a shop name, pincode, district, or local area to see matching salons."
              />
            </div>
          ) : null}

          {results.map((salon) => (
            <div
              key={salon._id}
              className="group rounded-[30px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 transition duration-200 hover:border-white/20 hover:bg-white/[0.08]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-semibold text-white">{salon.salonName}</h3>
                  <p className="mt-2 text-sm text-stone-300">
                    {salon.localArea}, {salon.district}
                  </p>
                </div>
                <StatusBadge status={salon.status} />
              </div>

              <div className="mt-5 grid gap-3 rounded-[24px] bg-black/18 p-4 text-sm text-stone-300">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Address</p>
                  <p className="mt-1">{salon.address}</p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Location</p>
                    <p className="mt-1">
                      {salon.state} • {salon.pincode}
                    </p>
                  </div>
                  <div className="rounded-full bg-white/8 px-3 py-2 text-xs font-semibold text-amber-100">
                    {salon.availableBarbers} barbers
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-3">
                <Button
                  type="button"
                  className="flex-1"
                  onClick={() => navigate(`/salons/${salon._id}`)}
                >
                  View salon
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => navigate(`/queue/${salon._id}`)}
                >
                  Queue
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default HomePage
