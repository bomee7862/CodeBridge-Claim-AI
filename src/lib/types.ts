export type Patient = { id: string; name: string; dob: string; payer: string }

export type OrderItem = { orgTestCode: string; name: string; loinc: string }

export type Order = { id: string; patient: Patient; items: OrderItem[] }

export type LabResult = {
  orderId: string
  itemCode: string
  reportedLoinc: string
  value: string
  unit: string
}

export type LoincToCpt = { loinc: string; cpt: string; description: string }

export type CoverageRule = {
  payer: string
  cpt: string
  conditions: string[]
}

export type Necessity = {
  icd10: string[]
  narrative: string
}

export type ClaimPreview = { lines: string[] }


