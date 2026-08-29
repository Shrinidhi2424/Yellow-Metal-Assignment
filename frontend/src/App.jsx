import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import IntakePage from './pages/IntakePage';
import DashboardPage from './pages/DashboardPage';
import './styles/index.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        {/* Navigation Header */}
        <Header />

        {/* Main Routed Page Area */}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<IntakePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Regulatory Footer */}
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
