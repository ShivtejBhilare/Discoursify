import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SessionProvider } from './context/SessionContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Sessions from './pages/Sessions';
import CreateSession from './pages/CreateSession';
import JoinByCode from './pages/JoinByCode';
import WaitingRoom from './pages/WaitingRoom';
import LiveGD from './pages/LiveGD';
import ContentHub from './pages/ContentHub';
import AdminPanel from './pages/AdminPanel';
import Recordings from './pages/Recordings';
import RecordingDetails from './pages/RecordingDetails';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <SessionProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/" element={<Layout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="join" element={<Sessions />} />
              <Route path="create-session" element={<CreateSession />} />
              <Route path="join-code" element={<JoinByCode />} />
              <Route path="waiting/:id" element={<WaitingRoom />} />
              <Route path="session/:id" element={<LiveGD />} />
              <Route path="content" element={<ContentHub />} />
              <Route path="admin" element={<AdminPanel />} />
              <Route path="recordings" element={<Recordings />} />
              <Route path="recordings/:id" element={<RecordingDetails />} />

              {/* Placeholders */}
              <Route path="performance" element={<Dashboard />} />
            </Route>
          </Routes>
        </Router>
      </SessionProvider>
    </AuthProvider>
  );
}

export default App;
