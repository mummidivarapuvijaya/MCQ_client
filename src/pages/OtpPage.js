import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useApiAction } from '../hooks/useApiAction';

function OtpPage() {
  const { callApi } = useApiAction();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', code: '' });

  const onSend = async (e) => {
    e.preventDefault();
    const data = await callApi('/auth/send-otp', 'POST', { email: form.email }, false);
    if (data?.sent) toast.success('OTP sent');
  };

  const onVerify = async (e) => {
    e.preventDefault();
    const data = await callApi('/auth/verify-otp', 'POST', form, false);
    if (data?.verified) {
      toast.success('OTP verified');
      navigate('/exam');
    }
  };

  return (
    <section className="card">
      <h2>Email OTP</h2>
      <form onSubmit={onSend} className="grid">
        <input placeholder="Enter email to receive OTP" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <button type="submit">Send OTP</button>
      </form>
      <form onSubmit={onVerify} className="grid">
        <input placeholder="Enter 6-digit OTP code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <button type="submit">Verify OTP</button>
      </form>
    </section>
  );
}

export default OtpPage;

