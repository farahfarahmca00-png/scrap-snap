import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SnapchatMockup from './components/SnapchatMockup';
import Dashboard from './components/Dashboard';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SnapchatMockup />} />
        <Route path="/s/:id" element={<SnapchatMockup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<SnapchatMockup />} />
      </Routes>
    </Router>
  );
}
