import React from 'react'
import Card, { CardBody, CardFooter, CardHeader } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { loincToCpt, necessityPreset, order, orderedTests } from '../lib/mock/data'
import { build837Preview } from '../lib/utils'
import { useLocation } from 'react-router-dom'
import { Link } from 'react-router-dom'

export default function ClaimSubmit(){
  const mapping = loincToCpt.find((m) => m.loinc === order.items[0].loinc)
  const preview = build837Preview(order, necessityPreset, mapping?.cpt ?? '00000')
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const patientId = params.get('patientId') || ''
  const patientRow = patientId ? orderedTests.find(o => o.patientId === patientId) : undefined

  const subtitle = patientRow ? `Patient: ${patientRow.patientId} · ${patientRow.patientName}` : undefined

  return (
    <Card>
      <CardHeader title="Claim Review & Submit (837 preview)" subtitle={subtitle} />
      <CardBody>
        {patientRow ? (
          <div className="mb-3 flex items-center gap-2">
            <Badge color="blue">Patient</Badge>
            <Badge color="gray">Patient: {patientRow.patientId} · {patientRow.patientName}</Badge>
          </div>
        ) : null}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <div className="text-sm font-semibold text-gray-900">Validation Checklist</div>
            <ChecklistItem text="Patient/Payer info verified" />
            <ChecklistItem text="LOINC mapping matched or accepted" />
            <ChecklistItem text={`CPT mapping (${mapping?.cpt}) selected`} />
            <ChecklistItem text="Coverage rules satisfied" />
            <ChecklistItem text={`Medical Necessity (ICD-10: ${necessityPreset.icd10.join(', ')})`} />
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold text-gray-900">837 Preview</div>
            <pre className="h-64 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-3 text-xs text-gray-800">{preview.lines.join('\n')}</pre>
          </div>
        </div>
      </CardBody>
      <CardFooter>
        <div className="flex justify-between">
          <a href={`#/demo/medical-necessity${search}`}>
            <Button variant="secondary">Back</Button>
          </a>
          <Button disabled>
            Submit (demo)
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}

function ChecklistItem({ text }: { text: string }){
  return (
    <div className="flex items-center gap-2 text-sm text-gray-800">
      <Badge color="green">Pass</Badge>
      <span>{text}</span>
    </div>
  )
}


