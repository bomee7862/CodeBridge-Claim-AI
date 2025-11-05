import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import './styles/index.css'
import DemoLayout from './routes/DemoLayout'
import ProviderSelect from './routes/ProviderSelect'
import OrderLookup from './routes/OrderLookup'
import LoincValidate from './routes/LoincValidate'
import CPTCoverage from './routes/CPTCoverage'
import Necessity from './routes/Necessity'
import ClaimSubmit from './routes/ClaimSubmit'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/demo/provider" replace />} />
        <Route path="/demo" element={<DemoLayout />}>
          <Route index element={<Navigate to="provider" replace />} />
          <Route path="provider" element={<ProviderSelect />} />
          <Route path="orders" element={<OrderLookup />} />
          <Route path="loinc-validate" element={<LoincValidate />} />
          <Route path="cpt-coverage" element={<CPTCoverage />} />
          <Route path="medical-necessity" element={<Necessity />} />
          <Route path="claim-submit" element={<ClaimSubmit />} />
        </Route>
        <Route path="*" element={<Navigate to="/demo/provider" replace />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>
)


