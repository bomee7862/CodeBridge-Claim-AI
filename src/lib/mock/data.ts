import { CoverageRule, LoincToCpt, Order, LabResult, Necessity } from '../types'

export const patient = { id: 'P-001', name: 'Jane Doe', dob: '1972-03-15', payer: 'Medicare' }

export const order: Order = {
  id: 'ORD-1001',
  patient,
  items: [
    { orgTestCode: 'LAB-HBA1C', name: 'Hemoglobin A1c', loinc: '4548-4' }
  ]
}

export const results: LabResult[] = [
  { orderId: order.id, itemCode: 'LAB-HBA1C', reportedLoinc: '4548-4', value: '7.8', unit: '%' }
]

export const loincToCpt: LoincToCpt[] = [
  { loinc: '4548-4', cpt: '83036', description: 'Hemoglobin; glycosylated (A1c)' }
]

export const coverageRules: CoverageRule[] = [
  {
    payer: 'Medicare',
    cpt: '83036',
    conditions: [
      'Diabetes diagnosis present (E10*, E11*)',
      'Frequency ≤ 4 per year',
      'Order by qualified provider'
    ]
  }
]

export const necessityPreset: Necessity = {
  icd10: ['E11.9'],
  narrative: 'Type 2 diabetes mellitus without complications. A1c monitoring indicated per standard of care.'
}

// New: providers and order summaries for lookup
export const providers = [
  { id: 'HOSP-001', name: 'Sunrise Medical Center' },
  { id: 'CLIN-002', name: 'Green Valley Clinic' },
  { id: 'HOSP-003', name: 'River City Hospital' }
]

export const testCatalog = [
  { code: 'LAB-CBC', name: 'CBC Panel' },
  { code: 'LAB-RETIC', name: 'Reticulocyte Panel' },
  { code: 'LAB-RENAL', name: 'Renal Panel' },
  { code: 'LAB-ELEC', name: 'Electrolyte Panel' },
  { code: 'LAB-AST', name: 'AST' },
  { code: 'LAB-ALT', name: 'ALT' },
  { code: 'LAB-GLU', name: 'Glucose' },
  { code: 'LAB-BC', name: 'Blood Culture' },
  { code: 'LAB-HGB', name: 'Hgb' },
  { code: 'LAB-PBS', name: 'PBS' },
  { code: 'LAB-BM', name: 'Bone Marrow Study' },
  { code: 'LAB-LIPID', name: 'Lipid Panel' },
  { code: 'LAB-CRP', name: 'CRP' },
  { code: 'LAB-ESR', name: 'ESR' },
  { code: 'LAB-TSH', name: 'TSH' }
]

// Sample expected LOINC by organizational test code (demo-only)
export const loincByTestCode: Record<string, string> = {
  'LAB-CBC': '57021-8',
  'LAB-RETIC': '14196-0',
  'LAB-RENAL': '24362-6',
  'LAB-ELEC': '24321-2',
  'LAB-AST': '1920-8',
  'LAB-ALT': '1742-6',
  'LAB-GLU': '2345-7',
  'LAB-BC': '600-7',
  'LAB-HGB': '718-7',
  'LAB-PBS': '58410-2',
  'LAB-BM': '14615-6',
  'LAB-LIPID': '24331-1',
  'LAB-CRP': '1988-5',
  'LAB-ESR': '4537-7',
  'LAB-TSH': '3016-3',
  'LAB-HBA1C': '4548-4'
}

// Sample CPT by organizational test code (demo-only, not authoritative)
export const cptByTestCode: Record<string, { cpt: string; description: string }> = {
  'LAB-CBC': { cpt: '85025', description: 'Complete CBC, automated and manual diff' },
  'LAB-RETIC': { cpt: '85045', description: 'Reticulocyte count, automated' },
  'LAB-RENAL': { cpt: '80069', description: 'Renal function panel' },
  'LAB-ELEC': { cpt: '80051', description: 'Electrolyte panel' },
  'LAB-AST': { cpt: '84450', description: 'AST (SGOT)' },
  'LAB-ALT': { cpt: '84460', description: 'ALT (SGPT)' },
  'LAB-GLU': { cpt: '82947', description: 'Glucose; quantitative' },
  'LAB-BC': { cpt: '87040', description: 'Culture, bacterial; blood' },
  'LAB-HGB': { cpt: '85018', description: 'Hemoglobin; quantitative' },
  'LAB-PBS': { cpt: '85032', description: 'Microscopic exam, blood smear' },
  'LAB-BM': { cpt: '38220', description: 'Bone marrow aspiration' },
  'LAB-LIPID': { cpt: '80061', description: 'Lipid panel' },
  'LAB-CRP': { cpt: '86140', description: 'C-reactive protein' },
  'LAB-ESR': { cpt: '85652', description: 'Erythrocyte sedimentation rate' },
  'LAB-TSH': { cpt: '84443', description: 'Thyroid stimulating hormone (TSH)' },
  'LAB-HBA1C': { cpt: '83036', description: 'Hemoglobin; glycosylated (A1c)' }
}

function dateISO(offsetDays: number){
  const base = new Date(Date.UTC(2025, 9, 1)) // 2025-10-01 UTC
  base.setUTCDate(base.getUTCDate() + offsetDays)
  return base.toISOString().slice(0, 10)
}

const demoPatients = [
  { id: 'P-001', name: 'Jane Doe' },
  { id: 'P-002', name: 'John Smith' },
  { id: 'P-003', name: 'Alice Johnson' },
  { id: 'P-004', name: 'Michael Lee' }
]

function generateOrdersForProvider(providerId: string, seqStart: number){
  return Array.from({ length: 15 }, (_, i) => {
    const t = testCatalog[i % testCatalog.length]
    const patient = demoPatients[i % demoPatients.length]
    return {
      id: `${providerId}-ORD-${seqStart + i + 1}`,
      providerId,
      testCode: t.code,
      testName: t.name,
      patientId: patient.id,
      patientName: patient.name,
      orderedAt: dateISO((i * 3) % 60),
      status: i % 5 === 0 ? 'In Progress' : 'Reported'
    }
  })
}

export const orderedTests = [
  ...generateOrdersForProvider('HOSP-001', 0),
  ...generateOrdersForProvider('CLIN-002', 1000),
  ...generateOrdersForProvider('HOSP-003', 2000)
]

// Mocked EMR/PDF-extracted diagnosis info per patient
export const patientEmr: Record<string, { icd10: string[]; diagnosedAt: string; source: 'EMR' | 'PDF' }> = {
  'P-001': { icd10: ['E11.9'], diagnosedAt: '2025-09-10', source: 'EMR' },
  'P-002': { icd10: ['E11.65', 'I10'], diagnosedAt: '2025-08-22', source: 'PDF' },
  'P-003': { icd10: ['E10.9'], diagnosedAt: '2025-10-05', source: 'EMR' },
  'P-004': { icd10: ['R79.89'], diagnosedAt: '2025-07-30', source: 'PDF' }
}


