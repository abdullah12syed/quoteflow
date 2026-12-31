import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from './components/landing/LandingPage.jsx';
import WorkspaceApp from './WorkspaceApp.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<WorkspaceApp />} />
        <Route path="/app/*" element={<WorkspaceApp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
