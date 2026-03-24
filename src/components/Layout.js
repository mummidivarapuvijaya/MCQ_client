import { NavLink } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

function Layout({ children }) {
  const { token } = useAppContext();

  return (
    <div className="page">
      <nav className="navbar-custom">
        <div className="navbar-brand">Havi Tech Solution</div>
        <div className="navbar-links">
          <NavLink to="/" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Home</NavLink>
          <NavLink to="/auth/register" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Register</NavLink>
          <NavLink to="/auth/login" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Login</NavLink>
          <NavLink to="/auth/otp" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Email OTP</NavLink>
          {token ? <NavLink to="/profile" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Profile</NavLink> : null}
          {token ? <NavLink to="/exam" className={({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`}>Exam</NavLink> : null}
        </div>
      </nav>
      {children}
    </div>
  );
}

export default Layout;

