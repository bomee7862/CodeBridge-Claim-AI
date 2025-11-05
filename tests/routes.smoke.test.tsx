import { describe, it, expect } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { render, screen } from '@testing-library/react'
import ProviderSelect from '../src/routes/ProviderSelect'
import OrderLookup from '../src/routes/OrderLookup'
import LoincValidate from '../src/routes/LoincValidate'
import CPTCoverage from '../src/routes/CPTCoverage'
import Necessity from '../src/routes/Necessity'
import ClaimSubmit from '../src/routes/ClaimSubmit'

describe('route smoke tests', () => {
  it('renders ProviderSelect', () => {
    render(
      <MemoryRouter initialEntries={["/demo/provider"]}>
        <Routes>
          <Route path="/demo/provider" element={<ProviderSelect />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText(/Select Ordering Provider/i)).toBeTruthy()
  })

  it('renders OrderLookup', () => {
    render(
      <MemoryRouter initialEntries={["/demo/orders"]}>
        <Routes>
          <Route path="/demo/orders" element={<OrderLookup />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText(/Order Queue/i)).toBeTruthy()
  })

  it('renders LoincValidate', () => {
    render(
      <MemoryRouter initialEntries={["/demo/loinc-validate"]}>
        <Routes>
          <Route path="/demo/loinc-validate" element={<LoincValidate />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText(/Validate LOINC/i)).toBeTruthy()
  })

  it('renders CPTCoverage', () => {
    render(
      <MemoryRouter initialEntries={["/demo/cpt-coverage"]}>
        <Routes>
          <Route path="/demo/cpt-coverage" element={<CPTCoverage />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText(/Coverage/i)).toBeTruthy()
  })

  it('renders Necessity', () => {
    render(
      <MemoryRouter initialEntries={["/demo/medical-necessity"]}>
        <Routes>
          <Route path="/demo/medical-necessity" element={<Necessity />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText(/Medical Necessity/i)).toBeTruthy()
  })

  it('renders ClaimSubmit', () => {
    render(
      <MemoryRouter initialEntries={["/demo/claim-submit"]}>
        <Routes>
          <Route path="/demo/claim-submit" element={<ClaimSubmit />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByText(/Claim Review/i)).toBeTruthy()
  })
})


