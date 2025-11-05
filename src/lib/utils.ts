import { ClaimPreview, Necessity, Order } from './types'

export function build837Preview(order: Order, necessity: Necessity, cptCode: string): ClaimPreview {
  // Simplified, non-compliant 837-like string list for demo purposes only
  const lines = [
    'ISA*00*          *00*          *ZZ*SENDER         *ZZ*RECEIVER       *240101*1200*^*00501*000000905*0*T*:~',
    'GS*HC*SENDER*RECEIVER*20240101*1200*1*X*005010X222A1~',
    'ST*837*0001*005010X222A1~',
    `CLM*${order.id}*0***11:B:1*Y*A*Y*Y~`,
    `NM1*QC*1*${order.patient.name}****MI*${order.patient.id}~`,
    `HI*ABK:${necessity.icd10.join(':')}~`,
    'LX*1~',
    `SV1*HC:${cptCode}*0*UN*1***1~`,
    'SE*8*0001~',
    'GE*1*1~',
    'IEA*1*000000905~'
  ]
  return { lines }
}


