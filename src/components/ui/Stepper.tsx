import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const steps = [
  { path: '/demo/provider', label: 'Clients' },
  { path: '/demo/orders', label: 'Order Queue' },
  { path: '/demo/loinc-validate', label: 'Result Review (LOINC)' },
  { path: '/demo/cpt-coverage', label: 'Coding (CPT & Coverage)' },
  { path: '/demo/medical-necessity', label: 'Medical Necessity' },
  { path: '/demo/claim-submit', label: 'Claims' }
]

function Icon({ name }: { name: string }){
  const common = 'h-5 w-5'
  switch (name) {
    case 'Clients':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {/* Hospital / building icon */}
          <path d="M4 21h16" />
          <path d="M6 21V9h12v12" />
          <path d="M10 21v-5h4v5" />
          {/* Medical cross */}
          <path d="M12 11v4" />
          <path d="M10 13h4" />
        </svg>
      )
    case 'Order Queue':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8 9h8M8 13h8M8 17h6" />
        </svg>
      )
    case 'Result Review (LOINC)':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="11" cy="11" r="6" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      )
    case 'Coding (CPT & Coverage)':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M7 7l5-3 5 3v5c0 4-3 7-5 8-2-1-5-4-5-8V7z" />
          <path d="M9 11h6" />
        </svg>
      )
    case 'Medical Necessity':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 21s-6-3.5-6-9a4 4 0 018 0 4 4 0 018 0c0 5.5-6 9-6 9" />
        </svg>
      )
    case 'Claims':
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 11l18-8-8 18-2-7-8-3z" />
        </svg>
      )
    default:
      return null
  }
}

export default function Stepper(){
  const { pathname } = useLocation()
  return (
    <nav className="space-y-1">
      {steps.map(s => {
        const active = pathname.startsWith(s.path)
        return (
          <Link
            key={s.path}
            to={s.path}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-base ${active ? 'bg-blue-50 text-blue-900 ring-1 ring-inset ring-blue-200' : 'text-blue-900 hover:bg-gray-50'}`}
          >
            <Icon name={s.label} />
            <span>{s.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}


