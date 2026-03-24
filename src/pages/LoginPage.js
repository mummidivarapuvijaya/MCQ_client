import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useApiAction } from '../hooks/useApiAction';
import { useAppContext } from '../context/AppContext';

function LoginPage() {
  const { callApi } = useApiAction();
  const { setToken } = useAppContext();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });

  const onSubmit = async (e) => {
    e.preventDefault();
    const data = await callApi('/auth/login', 'POST', form, false);
    if (data?.token) {
      setToken(data.token);
      toast.success('Login successful');
      navigate('/auth/otp');
    }
  };

  return (
    <section className="card">
      <h2>Login</h2>
      <form onSubmit={onSubmit} className="grid">
        <input placeholder="Enter registered email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input placeholder="Enter account password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit">Login</button>
      </form>
    </section>
  );
}

export default LoginPage;

