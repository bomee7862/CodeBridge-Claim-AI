import React, { useMemo, useState } from 'react'
import Card, { CardBody, CardFooter, CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { coverageRules, order, orderedTests, loincByTestCode, cptByTestCode } from '../lib/mock/data'
import { Link, useLocation } from 'react-router-dom'

export default function CPTCoverage(){
  const [payer, setPayer] = useState(order.patient.payer)
  const [cptOverride, setCptOverride] = useState<Record<string, string>>({})
  const [cptSearchOpen, setCptSearchOpen] = useState(false)
  const [cptSearchRowId, setCptSearchRowId] = useState<string | null>(null)
  const [cptSearchQuery, setCptSearchQuery] = useState('')
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const scope = params.get('scope') || ''
  const idsParam = params.get('ids') || ''
  const providerId = params.get('provider') || ''
  const from = params.get('from') || ''
  const to = params.get('to') || ''
  const patientId = params.get('patientId') || ''
  const patientRow = patientId ? orderedTests.find(o => o.patientId === patientId) : undefined

  const subtitle = patientRow ? `Patient: ${patientRow.patientId} · ${patientRow.patientName} · Payer: ${payer}` : `Payer: ${payer}`

  const ids = idsParam.split(',').filter(Boolean)
  const inDate = (d: string) => (!from || d >= from) && (!to || d <= to)
  const idsFromAll = scope === 'all' ? orderedTests.filter(o => o.providerId === providerId && inDate(o.orderedAt)).map(o => o.id) : []
  const effectiveIds = ids.length ? ids : idsFromAll
  const selectedOrders = effectiveIds.length ? orderedTests.filter(o => effectiveIds.includes(o.id)) : []

  const openCptSearch = (rowId: string) => { setCptSearchRowId(rowId); setCptSearchQuery(''); setCptSearchOpen(true) }
  const cptDescFor = (code: string) => {
    const found = Object.values(cptByTestCode).find(v => v.cpt === code)
    return found?.description || ''
  }
  const cptSuggestions = Array.from(new Set(Object.values(cptByTestCode).map(v => v.cpt)))
    .map(code => ({ code, description: cptDescFor(code) }))
  const filteredCpt = cptSuggestions.filter(s => s.code.includes(cptSearchQuery) || s.description.toLowerCase().includes(cptSearchQuery.toLowerCase()))
  const chooseCpt = (code: string) => {
    if (!cptSearchRowId) return
    setCptOverride(prev => ({ ...prev, [cptSearchRowId]: code }))
    setCptSearchOpen(false)
    setCptSearchRowId(null)
  }
  const revertCpt = (rowId: string) => {
    setCptOverride(prev => {
      const next = { ...prev }
      delete next[rowId]
      return next
    })
  }

  return (
    <Card>
      <CardHeader title="CPT Mapping & Coverage Rule Check" subtitle={subtitle} />
      <CardBody>
        {patientRow ? (
          <div className="mb-3 flex items-center gap-2">
            <Badge color="blue">Patient</Badge>
            <Badge color="gray">Patient: {patientRow.patientId} · {patientRow.patientName}</Badge>
          </div>
        ) : null}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-700">Payer</label>
            <select className="rounded-md border-gray-300 text-sm" value={payer} onChange={(e) => setPayer(e.target.value)}>
              <option>Medicare</option>
            </select>
          </div>

          <div className="rounded-md border border-gray-200 p-0 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Order ID</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Test</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Accepted LOINC</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">AI Recommended CPT</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {(selectedOrders.length ? selectedOrders : [{ id: order.id, testCode: order.items[0].orgTestCode, testName: order.items[0].name } as any]).map((o: any) => {
                  const expected = loincByTestCode[o.testCode] || '-'
                  const baseCpt = cptByTestCode[o.testCode]?.cpt || '—'
                  const rowId = o.id
                  const effectiveCpt = cptOverride[rowId] ?? baseCpt
                  const desc = effectiveCpt !== '—' ? cptDescFor(effectiveCpt) : ''
                  const coverage = effectiveCpt !== '—' && coverageRules.find(r => r.payer === payer && r.cpt === effectiveCpt)
                  return (
                    <tr key={o.id}>
                      <td className="px-3 py-2 text-sm text-gray-900">{o.id}</td>
                      <td className="px-3 py-2 text-sm text-gray-900">{o.testCode} · {o.testName}</td>
                      <td className="px-3 py-2 text-sm text-gray-900">AI {expected}</td>
                      <td className="px-3 py-2 text-sm text-gray-900">
                        {cptOverride[rowId] && baseCpt !== effectiveCpt ? (
                          <div className="flex items-center gap-2">
                            <span className="text-gray-500 line-through">AI {baseCpt}</span>
                            <span className="text-gray-400">→</span>
                            <span className="font-medium text-indigo-700">Selected {effectiveCpt}</span>
                            <Badge color="blue">Overridden</Badge>
                            <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => revertCpt(rowId)}>Revert</Button>
                          </div>
                        ) : (
                          <span>AI {effectiveCpt} {desc ? `· ${desc}` : ''}</span>
                        )}
                        <Button variant="secondary" className="ml-2 px-2 py-1 text-xs" onClick={() => openCptSearch(rowId)} aria-label="Search CPT">🔎</Button>
                      </td>
                      <td className="px-3 py-2 text-sm">{coverage ? <Badge color="green">Meets</Badge> : <Badge color="yellow">Check</Badge>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </CardBody>
      <CardFooter>
        <div className="flex justify-between">
          <Link to={`/demo/loinc-validate${search}`}><Button variant="secondary">Back</Button></Link>
          <Link to={`/demo/medical-necessity${search}`}><Button variant="purple">Next: Medical Necessity</Button></Link>
        </div>
      </CardFooter>
      {cptSearchOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-md rounded-lg bg-white p-4 shadow-lg">
            <div className="mb-2 text-sm font-semibold text-gray-900">Search CPT</div>
            <input
              autoFocus
              value={cptSearchQuery}
              onChange={(e)=>setCptSearchQuery(e.target.value)}
              placeholder="Search by code or description"
              className="mb-3 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <div className="max-h-60 overflow-auto">
              {filteredCpt.map(s => (
                <div
                  key={s.code}
                  className="flex w-full items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-gray-900">{s.code}</span>
                    <span className="text-gray-700">{s.description}</span>
                  </div>
                  <Button variant="navy" className="px-2 py-1 text-xs" onClick={()=>chooseCpt(s.code)}>Apply</Button>
                </div>
              ))}
              {filteredCpt.length === 0 ? (
                <div className="px-2 py-4 text-center text-xs text-gray-500">No results</div>
              ) : null}
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="secondary" onClick={()=>{ setCptSearchOpen(false); setCptSearchRowId(null) }}>Close</Button>
            </div>
          </div>
        </div>
      ) : null}
    </Card>
  )
}


