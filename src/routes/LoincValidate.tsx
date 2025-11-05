import React, { useMemo, useState } from 'react'
import Card, { CardBody, CardFooter, CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Table from '../components/ui/Table'
import { order, results, providers, orderedTests, loincByTestCode } from '../lib/mock/data'
import { Link, useLocation } from 'react-router-dom'

export default function LoincValidate(){
  const [override, setOverride] = useState(false)
  const [acceptedIds, setAcceptedIds] = useState<Set<string>>(new Set())
  const [expectedOverride, setExpectedOverride] = useState<Record<string, string>>({})
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchRowId, setSearchRowId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const loincSuggestions = [
    { code: '4548-4', name: 'Hemoglobin A1c' },
    { code: '2345-7', name: 'Glucose' },
    { code: '718-7', name: 'Hemoglobin' },
    { code: '1988-5', name: 'CRP' },
    { code: '3016-3', name: 'TSH' },
    { code: '57021-8', name: 'CBC Panel' }
  ]
  const filteredLoinc = loincSuggestions.filter(s =>
    s.code.includes(searchQuery) || s.name.toLowerCase().includes(searchQuery.toLowerCase())
  )
  const openSearch = (rowId: string) => { setSearchRowId(rowId); setSearchQuery(''); setSearchOpen(true) }
  const chooseLoinc = (code: string) => {
    if (!searchRowId) return
    setExpectedOverride(prev => ({ ...prev, [searchRowId]: code }))
    setSearchOpen(false)
    setSearchRowId(null)
  }
  const revertOne = (rowId: string) => {
    setExpectedOverride(prev => {
      const next = { ...prev }
      delete next[rowId]
      return next
    })
  }
  const getVisibleIds = () => (selectedOrders.length
    ? selectedOrders.map(o => o.id)
    : data.map(({ it }, idx) => `${it.orgTestCode}-${idx}`))
  const acceptAll = () => {
    const visibleIds = getVisibleIds()
    setAcceptedIds(prev => new Set([...prev, ...visibleIds]))
  }
  const revertAll = () => {
    const visibleIds = new Set(getVisibleIds())
    setAcceptedIds(prev => {
      const next = new Set(prev)
      visibleIds.forEach(id => next.delete(id))
      return next
    })
  }
  const data = order.items.map((it) => {
    const res = results.find((r) => r.itemCode === it.orgTestCode)
    const match = res?.reportedLoinc === it.loinc
    return { it, res, match }
  })

  const { search } = useLocation()
  const qp = useMemo(() => new URLSearchParams(search), [search])
  const scope = qp.get('scope') || 'single'
  const idsParam = qp.get('ids') || ''
  const ids = idsParam.split(',').filter(Boolean)
  const providerId = qp.get('provider') || ''
  const from = qp.get('from') || ''
  const to = qp.get('to') || ''
  const provider = providers.find(p => p.id === providerId)
  const patientId = qp.get('patientId') || ''
  const patientRow = patientId ? orderedTests.find(o => o.patientId === patientId) : undefined

  // derive effective IDs from scope if ids missing
  const inDate = (d: string) => (!from || d >= from) && (!to || d <= to)
  const idsFromAll = scope === 'all' ? orderedTests.filter(o => o.providerId === providerId && inDate(o.orderedAt)).map(o => o.id) : []
  const idsFromPatient = scope === 'patient' && !ids.length && patientId
    ? orderedTests.filter(o => o.patientId === patientId).map(o => o.id)
    : []
  const effectiveIds = (ids.length ? ids : (idsFromAll.length ? idsFromAll : idsFromPatient))

  const subtitle = patientRow ? `Patient: ${patientRow.patientId} · ${patientRow.patientName}` : undefined

  // Build table rows: if ids provided, list those orders; otherwise fallback to single mock order
  const selectedOrders = effectiveIds.length ? orderedTests.filter(o => effectiveIds.includes(o.id)) : []
  const tableHeaders = ["Org Code", "Test Name", "AI Expected LOINC", "Reported LOINC", "Result", "Accept"]
  const acceptOne = (id: string) => {
    setAcceptedIds(prev => {
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }
  const tableRows = selectedOrders.length
    ? selectedOrders.map((o, idx) => {
        const baseExpected = loincByTestCode[o.testCode] || '-'
        const rowId = o.id
        const effectiveExpected = expectedOverride[rowId] ?? baseExpected
        // Add one unmatched case deterministically (first row)
        const reported = idx === 0 && effectiveExpected !== '-' ? '00000-0' : effectiveExpected
        const match = effectiveExpected !== '-' && effectiveExpected === reported
        const isAccepted = acceptedIds.has(o.id)
        return [
          o.testCode,
          o.testName,
          (
            <div key={`${rowId}-exp`} className="flex items-center gap-2">
              {expectedOverride[rowId] && baseExpected !== effectiveExpected ? (
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 line-through">AI {baseExpected}</span>
                  <span className="text-gray-400">→</span>
                  <span className="font-medium text-indigo-700">Selected {effectiveExpected}</span>
                  <Badge color="blue">Overridden</Badge>
                  <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => revertOne(rowId)}>Revert</Button>
                </div>
              ) : (
                <span>AI {effectiveExpected}</span>
              )}
              <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => openSearch(rowId)} aria-label="Search LOINC">🔎</Button>
            </div>
          ),
          reported,
          match ? <Badge key={`${o.id}-match`} color="green">Matched</Badge> : <Badge key={`${o.id}-mismatch`} color="red">Mismatched</Badge>,
          isAccepted ? <Badge key={`${o.id}-accepted`} color="blue">Accepted</Badge> : (
            <Button key={`${o.id}-accept`} variant="navy" onClick={() => acceptOne(o.id)}>Accept</Button>
          )
        ]
      })
    : data.map(({ it, res, match }, idx) => {
        // build a demo id from orgTestCode
        const rowId = `${it.orgTestCode}-${idx}`
        const baseExpected = it.loinc
        const effectiveExpected = expectedOverride[rowId] ?? baseExpected
        return [
          it.orgTestCode,
          it.name,
          (
            <div key={`${rowId}-exp`} className="flex items-center gap-2">
              {expectedOverride[rowId] && baseExpected !== effectiveExpected ? (
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 line-through">AI {baseExpected}</span>
                  <span className="text-gray-400">→</span>
                  <span className="font-medium text-indigo-700">Selected {effectiveExpected}</span>
                  <Badge color="blue">Overridden</Badge>
                  <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => revertOne(rowId)}>Revert</Button>
                </div>
              ) : (
                <span>AI {effectiveExpected}</span>
              )}
              <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => openSearch(rowId)} aria-label="Search LOINC">🔎</Button>
            </div>
          ),
          res?.reportedLoinc ?? '-',
          match ? <Badge key={`${rowId}-match`} color="green">Matched</Badge> : <Badge key={`${rowId}-mismatch`} color="red">Mismatched</Badge>,
          acceptedIds.has(rowId) ? <Badge key={`${rowId}-accepted`} color="blue">Accepted</Badge> : (
            <Button key={`${rowId}-accept`} variant="navy" onClick={() => acceptOne(rowId)}>Accept</Button>
          )
        ]
      })

  // craft next params to carry all visible orders forward
  const nextParams = new URLSearchParams(search)
  if (selectedOrders.length) {
    nextParams.set('ids', selectedOrders.map(o => o.id).join(','))
    nextParams.set('scope', 'selected')
  }
  const nextSearch = `?${nextParams.toString()}`

  return (
    <Card>
      <CardHeader title="Validate LOINC Mapping" subtitle={subtitle} />
      <CardBody>
        {searchOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
            <div className="w-full max-w-md rounded-lg bg-white p-4 shadow-lg">
              <div className="mb-2 text-sm font-semibold text-gray-900">Search LOINC</div>
              <input
                autoFocus
                value={searchQuery}
                onChange={(e)=>setSearchQuery(e.target.value)}
                placeholder="Search by code or name"
                className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
              <div className="max-h-60 overflow-auto">
                {filteredLoinc.map(s => (
                  <div
                    key={s.code}
                    className="flex w-full items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-gray-900">{s.name}</span>
                      <span className="font-mono text-gray-700">{s.code}</span>
                    </div>
                    <Button variant="navy" className="px-2 py-1 text-xs" onClick={()=>chooseLoinc(s.code)}>Apply</Button>
                  </div>
                ))}
                {filteredLoinc.length === 0 ? (
                  <div className="px-2 py-4 text-center text-xs text-gray-500">No results</div>
                ) : null}
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <Button variant="secondary" onClick={()=>{ setSearchOpen(false); setSearchRowId(null) }}>Close</Button>
              </div>
            </div>
          </div>
        ) : null}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Badge color="blue">Scope: {scope}</Badge>
          {scope === 'single' && ids.length ? <Badge color="green">1 order</Badge> : null}
          {scope === 'selected' ? <Badge color="green">{ids.length} orders</Badge> : null}
          {scope === 'patient' && ids.length ? <Badge color="green">{ids.length} orders</Badge> : null}
          {scope === 'patient' && patientRow ? (
            <>
              <Badge color="blue">Patient</Badge>
              <Badge color="gray">Patient: {patientRow.patientId} · {patientRow.patientName}</Badge>
            </>
          ) : null}
          {Object.keys(expectedOverride).length > 0 ? (
            <Badge color="yellow">Overrides: {Object.keys(expectedOverride).length}</Badge>
          ) : null}
          {scope === 'all' ? (
            <>
              {provider ? <Badge color="gray">{provider.name}</Badge> : null}
              <Badge color="gray">{from} → {to}</Badge>
              <Badge color="green">All filtered</Badge>
            </>
          ) : null}
        </div>
        <div className="mb-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">Validate reported LOINC against expected LOINC.</div>
          {(() => {
            const visibleIds = getVisibleIds()
            const allAccepted = visibleIds.every(id => acceptedIds.has(id))
            return allAccepted ? (
              <Button variant="indigo" onClick={revertAll}>Revert all</Button>
            ) : (
              <Button variant="indigo" onClick={acceptAll}>Accept all</Button>
            )
          })()}
        </div>
        <Table headers={tableHeaders} rows={tableRows} />
      </CardBody>
      <CardFooter>
        <div className="flex justify-between">
          <Link to={`/demo/orders${search}`}><Button variant="secondary">Back</Button></Link>
          <Link to={`/demo/cpt-coverage${nextSearch}`}><Button variant="purple">Next: CPT/Coverage</Button></Link>
        </div>
      </CardFooter>
    </Card>
  )
}


