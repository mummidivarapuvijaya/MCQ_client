import { Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import OtpPage from './pages/OtpPage';
import ProfilePage from './pages/ProfilePage';
import ExamPage from './pages/ExamPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import { ToastContainer } from 'react-toastify';
import './App.css';

function App() {
  return (
    <AppProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/otp" element={<OtpPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/exam" element={<ExamPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
      <ToastContainer position="top-right" autoClose={2500} />
    </AppProvider>
  );
}

export default App;
