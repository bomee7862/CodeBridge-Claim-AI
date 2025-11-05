import React, { useState } from 'react'
import Card, { CardBody, CardFooter, CardHeader } from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Tabs from '../components/ui/Tabs'
import { necessityPreset, order, orderedTests, loincByTestCode, cptByTestCode, patientEmr } from '../lib/mock/data'
import { Link, useLocation } from 'react-router-dom'

export default function Necessity(){
  const [codes, setCodes] = useState<string[]>(necessityPreset.icd10)
  const [tab, setTab] = useState<'preview' | 'raw'>('preview')
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const patientId = params.get('patientId') || ''
  const patientRow = patientId ? orderedTests.find(o => o.patientId === patientId) : undefined
  const scope = params.get('scope') || ''
  const idsParam = params.get('ids') || ''
  const providerId = params.get('provider') || ''
  const from = params.get('from') || ''
  const to = params.get('to') || ''
  const ids = idsParam.split(',').filter(Boolean)
  const inDate = (d: string) => (!from || d >= from) && (!to || d <= to)
  const idsFromAll = scope === 'all' ? orderedTests.filter(o => o.providerId === providerId && inDate(o.orderedAt)).map(o => o.id) : []
  const effectiveIds = ids.length ? ids : idsFromAll
  const selectedOrders = effectiveIds.length ? orderedTests.filter(o => effectiveIds.includes(o.id)) : []

  const subtitle = patientRow ? `Patient: ${patientRow.patientId} · ${patientRow.patientName}` : undefined

  return (
    <Card>
      <CardHeader title="AI Medical Necessity (Auto-generate)" subtitle={subtitle} />
      <CardBody>
        {patientRow ? (
          <div className="mb-3 flex items-center gap-2">
            <Badge color="blue">Patient</Badge>
            <Badge color="gray">Patient: {patientRow.patientId} · {patientRow.patientName}</Badge>
          </div>
        ) : null}
        {selectedOrders.length ? (
          <div className="mb-3">
            <div className="mb-2 text-sm font-semibold text-gray-900">Selected Orders ({selectedOrders.length})</div>
            <div className="rounded-md border border-gray-200 p-0 overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Order ID</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Test</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Expected LOINC</th>
                    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Recommended CPT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {selectedOrders.map((o) => {
                    const expected = loincByTestCode[o.testCode] || '-'
                    const cpt = cptByTestCode[o.testCode]?.cpt || '—'
                    const desc = cptByTestCode[o.testCode]?.description || ''
                    return (
                      <tr key={o.id}>
                        <td className="px-3 py-2 text-sm text-gray-900">{o.id}</td>
                        <td className="px-3 py-2 text-sm text-gray-900">{o.testCode} · {o.testName}</td>
                        <td className="px-3 py-2 text-sm text-gray-900">{expected}</td>
                        <td className="px-3 py-2 text-sm text-gray-900">{cpt} {desc ? `· ${desc}` : ''}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
        <div className="grid gap-6 md:grid-cols-3">
          {patientRow ? (
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-900">From EMR/PDF</div>
              {(() => {
                const emr = patientEmr[patientRow.patientId]
                if (!emr) return <div className="text-xs text-gray-500">No EMR/PDF data</div>
                return (
                  <div className="rounded-md border border-gray-200 p-3">
                    <div className="mb-2 text-xs text-gray-500">Source: {emr.source} · Dx date: {emr.diagnosedAt}</div>
                    <div className="flex flex-wrap gap-2">
                      {emr.icd10.map(icd => (
                        <Badge key={icd} color="gray">{icd}</Badge>
                      ))}
                    </div>
                  </div>
                )
              })()}
            </div>
          ) : <div />}
          <div className="space-y-3">
            <div className="text-sm font-medium text-gray-900">ICD-10 Candidates</div>
            {['E11.9', 'E11.65', 'E10.9'].map((code) => (
              <label key={code} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="rounded border-gray-300"
                  checked={codes.includes(code)}
                  onChange={(e) =>
                    setCodes((prev) => (e.target.checked ? [...prev, code] : prev.filter((c) => c !== code)))
                  }
                />
                {code}
              </label>
            ))}
          </div>
          <div>
            <Tabs tabs={[{ id: 'preview', label: 'AI Recommended Medical Necessity' }, { id: 'raw', label: 'Raw' }]} active={tab} onChange={(t) => setTab(t as any)} />
            {tab === 'preview' ? (
              <div className="mt-3 rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800">
                {necessityPreset.narrative}
              </div>
            ) : (
              <textarea className="mt-3 h-32 w-full rounded-md border-gray-300 text-sm" defaultValue={necessityPreset.narrative} />
            )}
          </div>
        </div>
      </CardBody>
      <CardFooter>
        <div className="flex justify-between">
          <Link to={`/demo/cpt-coverage${search}`}><Button variant="secondary">Back</Button></Link>
          <Link to={`/demo/claim-submit${search}`}><Button variant="purple">Next: Claim Review/Submit</Button></Link>
        </div>
      </CardFooter>
    </Card>
  )
}


