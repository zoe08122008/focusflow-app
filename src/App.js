import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Onboarding    from './screens/Onboarding';
import Home          from './screens/Home';
import Pronunciation from './screens/Pronunciation';
import Dictee        from './screens/Dictee';
import Pomodoro      from './screens/Pomodoro';
import Checklist     from './screens/Checklist';
import CalmZone      from './screens/CalmZone';
import ParentDashboard from './screens/ParentDashboard';
import Accounts from './screens/Accounts';
import './App.css';

function AppRoutes() {
  const { state, activeAccountId, ready } = useApp();

  if (!ready) {
    return (
      <div className="app-container" style={{ padding: 24 }}>
        Chargement...
      </div>
    );
  }

  if (!activeAccountId) {
    return (
      <div className="app-container">
        <Accounts />
      </div>
    );
  }

  if (!state.onboardingComplete) {
    return (
      <div className="app-container">
        <Onboarding />
      </div>
    );
  }

  return (
    <div className="app-container">
      <Routes>
        <Route path="/"             element={<Navigate to="/home" replace />} />
        <Route path="/home"         element={<Home />} />
        <Route path="/pronunciation" element={<Pronunciation />} />
        <Route path="/dictee"       element={<Dictee />} />
        <Route path="/pomodoro"     element={<Pomodoro />} />
        <Route path="/checklist"    element={<Checklist />} />
        <Route path="/calm"         element={<CalmZone />} />
        <Route path="/parents"      element={<ParentDashboard />} />
        <Route path="/accounts"     element={<Accounts />} />
        <Route path="*"             element={<Navigate to="/home" replace />} />
      </Routes>
      <Navbar />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
