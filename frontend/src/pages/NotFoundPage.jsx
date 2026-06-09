import { Link } from 'react-router-dom'

import { Button } from '../components/Button.jsx'

function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#140f10] px-4 text-stone-100">
      <div className="max-w-xl rounded-[36px] border border-white/10 bg-white/6 p-10 text-center backdrop-blur-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.34em] text-amber-300">404</p>
        <h1 className="mt-4 font-['Space_Grotesk'] text-4xl font-bold text-white">
          Page not found
        </h1>
        <p className="mt-4 text-stone-400">
          The route you opened does not exist in EasySalon yet.
        </p>
        <Link to="/" className="mt-8 inline-flex">
          <Button>Go home</Button>
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage
