import React, { useMemo, useState } from 'react'
import Card, { CardBody, CardFooter, CardHeader } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Table from '../components/ui/Table'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { orderedTests, providers } from '../lib/mock/data'

function useQuery(){
  const { search } = useLocation()
  return useMemo(() => new URLSearchParams(search), [search])
}

export default function OrderLookup(){
  const query = useQuery()
  const providerId = query.get('provider') ?? providers[0]?.id ?? ''
  const provider = providers.find(p => p.id === providerId)
  const [from, setFrom] = useState('2025-10-01')
  const [to, setTo] = useState('2025-11-30')

  const baseRows = orderedTests
    .filter(o => o.providerId === providerId)
    .filter(o => (!from || o.orderedAt >= from) && (!to || o.orderedAt <= to))

  const [patientFilterId, setPatientFilterId] = useState('')
  const rows = patientFilterId ? baseRows.filter(r => r.patientId === patientFilterId) : baseRows

  const [selected, setSelected] = useState<Set<string>>(new Set())

  const selectReportedInFilter = () => {
    const ids = rows.filter(r => r.status === 'Reported').map(r => r.id)
    setSelected(new Set(ids))
  }

  const toggleOne = (id: string, checked: boolean) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (checked) next.add(id); else next.delete(id)
      return next
    })
  }

  const allInPageChecked = rows.length > 0 && rows.every(r => selected.has(r.id))
  const someInPageChecked = rows.some(r => selected.has(r.id))
  const toggleAllInPage = (checked: boolean) => {
    setSelected(prev => {
      const next = new Set(prev)
      rows.forEach(r => { if (checked) next.add(r.id); else next.delete(r.id) })
      return next
    })
  }

  const nextHref = selected.size > 0
    ? `/demo/loinc-validate?scope=selected&ids=${encodeURIComponent(Array.from(selected).join(','))}`
    : (rows.length > 0 ? `/demo/loinc-validate?scope=all&provider=${encodeURIComponent(providerId)}&from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}` : '')

  const logoMap: Record<string, string> = {
    'HOSP-001': '/logos/clients/sunrise.svg'
  }
  const rightEl = (
    <div className="flex items-center gap-3">
      {logoMap[providerId] ? <img src={logoMap[providerId]} alt="Client Logo" className="h-6 w-6 rounded" /> : null}
      <span className="text-sm text-gray-700">{provider ? provider.name : 'Unknown provider'}</span>
      <div className="hidden md:flex items-center gap-2">
        <input aria-label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-md border-gray-300 text-xs px-2 py-1" />
        <span className="text-gray-300">–</span>
        <input aria-label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-md border-gray-300 text-xs px-2 py-1" />
      </div>
    </div>
  )

  return (
    <Card>
      <CardHeader title="Order Queue" right={rightEl} />
      <CardBody>
        <div className="mb-4 flex flex-wrap items-end gap-4">
          {/* Patient-level validate & filter */}
          <PatientValidate
            rows={baseRows}
            onSelectPatient={(id)=>setPatientFilterId(id)}
            onSelectIds={(ids)=>setSelected(new Set(ids))}
          />
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={selectReportedInFilter}>Select Reported</Button>
            <span className="text-xs text-gray-500">Selected: {selected.size}</span>
          </div>
        </div>
        {rows.length === 0 ? (
          <div className="flex items-center justify-center rounded-md border border-dashed border-gray-300 py-16 text-sm text-gray-500">
            No orders in the current filter.
          </div>
        ) : (
          <Table
            headers={[
              <input key="all" type="checkbox" aria-label="Select all" checked={allInPageChecked} ref={el=>{ if(el) el.indeterminate = !allInPageChecked && someInPageChecked }} onChange={(e)=>toggleAllInPage(e.target.checked)} className="h-4 w-4 rounded border-gray-300" />,
              'Order ID', 'Patient', 'Test Code', 'Test Name', 'Ordered At', 'Status', ''
            ]}
            rows={rows.map((o) => [
              <input key={o.id} type="checkbox" checked={selected.has(o.id)} onChange={(e)=>toggleOne(o.id, e.target.checked)} className="h-4 w-4 rounded border-gray-300" />,
              o.id,
              o.patientName ?? '-',
              o.testCode,
              o.testName,
              o.orderedAt,
              o.status,
              <Link key={`go-${o.id}`} to={`/demo/loinc-validate?scope=single&ids=${encodeURIComponent(o.id)}`}><Button variant="secondary">Validate</Button></Link>
            ])}
          />
        )}
      </CardBody>
      <CardFooter>
        <div className="flex justify-between">
          <Link to="/demo/provider"><Button variant="secondary">Back</Button></Link>
          {nextHref ? (
            <Link to={nextHref}><Button variant="purple">Next: LOINC Validation</Button></Link>
          ) : (
            <Button variant="purple" disabled>Next: LOINC Validation</Button>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}

function PatientValidate({ rows, onSelectPatient, onSelectIds }: { rows: Array<any>, onSelectPatient: (id: string)=>void, onSelectIds: (ids: string[])=>void }){
  const navigate = useNavigate()
  const [patientId, setPatientId] = useState('')
  const [query, setQuery] = useState('')
  const patients = Array.from(new Map(rows.map(r => [r.patientId, r.patientName])).entries())
    .map(([id, name]) => ({ id: id as string, name: name as string }))
  const filtered = patients.filter(p =>
    p.id.toLowerCase().includes(query.toLowerCase()) ||
    p.name.toLowerCase().includes(query.toLowerCase())
  )

  const canGo = patientId && patients.some(p => p.id === patientId)
  const go = () => {
    if (!canGo) return
    const ids = rows.filter(r => r.patientId === patientId).map(r => r.id)
    navigate(`/demo/loinc-validate?scope=patient&patientId=${encodeURIComponent(patientId)}&ids=${encodeURIComponent(ids.join(','))}`)
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        placeholder="Search by ID or name"
        className="w-44 rounded-md border-gray-300 text-sm"
        value={query}
        onChange={(e)=>setQuery(e.target.value)}
      />
      <select
        className="rounded-md border-gray-300 text-sm"
        value={patientId}
        onChange={(e)=>{
          const id = e.target.value
          setPatientId(id)
          onSelectPatient(id)
          const ids = rows.filter(r => r.patientId === id).map(r => r.id)
          onSelectIds(ids)
        }}
      >
        <option value="">Select patient...</option>
        {filtered.map(p => (
          <option key={p.id} value={p.id}>{p.name} ({p.id})</option>
        ))}
      </select>
      <Button variant="secondary" onClick={go} disabled={!canGo}>Validate Patient</Button>
    </div>
  )
}


