import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

function HomePage() {
  const { token } = useAppContext();

  return (
    <>
      <section className="hero-banner">
        <h2>Hanvi Tech Solution Online Exam</h2>
        <p>
          Secure MCQ platform with OTP verification, role-based access, anti-cheat monitoring, and trusted backend result calculation.
        </p>
        <div className="d-flex gap-2 flex-wrap">
          <Link className="btn btn-light" to="/auth/register">Register</Link>
          <Link className="btn btn-outline-light" to="/auth/login">Login</Link>
          {token ? <Link className="btn btn-warning" to="/exam">Start Exam</Link> : null}
        </div>
      </section>

      <section className="card">
        <h2>Platform Highlights</h2>
        <div className="feature-grid">
          <div className="feature-tile">
            <h5>Secure Login + OTP</h5>
            <p>Student login with password hashing and email OTP verification flow.</p>
          </div>
          <div className="feature-tile">
            <h5>Strict Exam Rules</h5>
            <p>6 languages max, 5 random questions each language, total 30 questions.</p>
          </div>
          <div className="feature-tile">
            <h5>Anti-Cheat Monitoring</h5>
            <p>Tab switch, blur, devtools, screenshot events and auto-submit on violations.</p>
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;

