import { NavLink } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

function Layout({ children }) {
  const { token, role, setToken, setExamCode, setExamId, setExamQuestions } = useAppContext();
  const navigate = useNavigate();

  const onLogout = () => {
    setToken('');
    setExamCode('');
    setExamId('');
    setExamQuestions([]);
    navigate('/');
  };

  return (
    <div className="page">
      <nav className="navbar-custom">
        <div className="navbar-brand">Hanvi Tech Solution</div>
        <div className="navbar-links">
          <NavLink to="/" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Home</NavLink>
          <NavLink to="/auth/register" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Register</NavLink>
          <NavLink to="/auth/login" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Login</NavLink>
          <NavLink to="/auth/otp" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Email OTP</NavLink>
          {token ? <NavLink to="/profile" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Profile</NavLink> : null}
          {token ? <NavLink to="/exam" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Exam</NavLink> : null}
          {token && role === 'admin' ? <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Admin</NavLink> : null}
          {token ? <button type="button" className="nav-pill nav-button" onClick={onLogout}>Logout</button> : null}
        </div>
      </nav>
      {children}
    </div>
  );
}

export default Layout;

