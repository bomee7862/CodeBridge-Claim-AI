import React from 'react'
import { Outlet } from 'react-router-dom'
import Stepper from '../components/ui/Stepper'

export default function DemoLayout(){
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container-narrow py-4">
          <div className="flex items-center gap-3">
            <img src="/logos/logo.svg" alt="Logo" className="h-7 w-7" />
            <h1 className="text-lg font-semibold text-gray-900">CodeBridge & Claim AI</h1>
          </div>
          <p className="text-sm text-gray-500"></p>
        </div>
      </header>
      <main className="container-narrow py-6">
        <div className="relative">
          <div aria-hidden className="absolute inset-y-0 left-0 w-[calc(14rem+1cm)] bg-white border-r border-gray-300 shadow-[4px_0_12px_-6px_rgba(0,0,0,0.3)]" />
          <div className="relative flex gap-4">
            <aside className="w-[calc(14rem+1cm)]">
              <div className="sticky top-6">
                <Stepper />
              </div>
            </aside>
            <section className="min-w-0 flex-1">
              <Outlet />
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}


