import React, { useMemo, useState } from 'react'
import Card, { CardBody, CardFooter, CardHeader } from '../components/ui/Card'
import Button from '../components/ui/Button'
import { Link } from 'react-router-dom'
import { providers, orderedTests } from '../lib/mock/data'

export default function ProviderSelect(){
  const [providerId, setProviderId] = useState(providers[0]?.id ?? '')
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [uploaded, setUploaded] = useState(false)

  const stats = useMemo(() => {
    const rows = orderedTests.filter(o => o.providerId === providerId)
    const patientCount = new Set(rows.map(r => r.patientId)).size
    const orderCount = rows.length
    return { patientCount, orderCount }
  }, [providerId])

  const onPdfChange = (f: File | null) => {
    setPdfFile(f)
    if (f) setUploaded(true)
    else setUploaded(false)
  }
  return (
    <Card>
      <CardHeader title="Select Ordering Provider" />
      <CardBody>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-700">Provider</label>
            <select className="rounded-md border-gray-300 text-sm" value={providerId} onChange={(e) => setProviderId(e.target.value)}>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <div className="text-sm font-medium text-gray-900 mb-2">Upload requisition PDF</div>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md border-2 border-dashed border-gray-300 px-3 py-3 hover:border-gray-400">
              <div className="text-xs text-gray-600">
                {pdfFile ? (
                  <>
                    <div className="font-medium text-gray-900">{pdfFile.name}</div>
                    <div className="text-gray-500">Uploaded • {Math.max(1, Math.round((pdfFile.size/1024)))} KB</div>
                  </>
                ) : (
                  <>
                    <div className="font-medium text-gray-900">Choose PDF</div>
                    <div className="text-gray-500">Drop a file or click to select</div>
                  </>
                )}
              </div>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e)=>onPdfChange(e.target.files && e.target.files[0] ? e.target.files[0] : null)}
              />
              <Button variant="secondary" className="shrink-0">Browse</Button>
            </label>
            {uploaded ? (
              <div className="mt-3 rounded-md border border-gray-200 bg-gray-50 p-3 text-sm">
                <div className="mb-1 text-gray-900">Parsed summary (from PDF for {providers.find(p=>p.id===providerId)?.name}):</div>
                <div className="text-gray-700">Patients: <span className="font-medium">{stats.patientCount}</span></div>
                <div className="text-gray-700">Orders: <span className="font-medium">{stats.orderCount}</span></div>
              </div>
            ) : null}
          </div>
        </div>
      </CardBody>
      <CardFooter>
        <div className="flex justify-end">
          <Link to={`/demo/orders?provider=${encodeURIComponent(providerId)}`}>
            <Button>Next: Orders</Button>
          </Link>
        </div>
      </CardFooter>
    </Card>
  )
}


