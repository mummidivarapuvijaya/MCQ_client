import { useState } from 'react';
import { toast } from 'react-toastify';
import { useApiAction } from '../hooks/useApiAction';
import { useAppContext } from '../context/AppContext';

function RegisterPage() {
  const { callApi } = useApiAction();
  const { setToken } = useAppContext();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    education: '',
    courseCode: 101,
    termsAccepted: true
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    const data = await callApi('/auth/register', 'POST', form, false);
    if (data?.token) {
      setToken(data.token);
      toast.success('User created successfully');
    }
  };

  return (
    <section className="card">
      <h2>Register</h2>
      <form onSubmit={onSubmit} className="grid">
        <input placeholder="Enter full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Enter email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input placeholder="Enter password (min 8 characters)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <input placeholder="Enter education (e.g., B.Tech CSE)" value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} />
        <input placeholder="Enter course code (e.g., 101)" type="number" value={form.courseCode} onChange={(e) => setForm({ ...form, courseCode: Number(e.target.value) })} />
        <label className="d-flex align-items-center gap-2">
          <input
            type="checkbox"
            checked={form.termsAccepted}
            onChange={(e) => setForm({ ...form, termsAccepted: e.target.checked })}
          />
          <span>I accept Terms & Conditions (mandatory)</span>
        </label>
        <button type="submit" disabled={!form.termsAccepted}>Register</button>
      </form>
    </section>
  );
}

export default RegisterPage;

