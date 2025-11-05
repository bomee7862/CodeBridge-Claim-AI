import React from 'react'

export default function Card({ children, className = '' }: { children: React.ReactNode; className?: string }){
  return <div className={`rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}>{children}</div>
}

export function CardHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }){
  return (
    <div className="border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {subtitle ? <p className="mt-1 text-sm text-gray-500">{subtitle}</p> : null}
        </div>
        {right ? <div className="text-sm text-gray-700">{right}</div> : null}
      </div>
    </div>
  )
}

export function CardBody({ children, className = '' }: { children: React.ReactNode; className?: string }){
  return <div className={`p-4 ${className}`}>{children}</div>
}

export function CardFooter({ children, className = '' }: { children: React.ReactNode; className?: string }){
  return <div className={`border-t border-gray-200 px-4 py-3 ${className}`}>{children}</div>
}


