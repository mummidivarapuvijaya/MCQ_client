import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AppContext = createContext(null);

function parseJwtRole(token) {
  if (!token) return '';
  try {
    const payload = token.split('.')[1];
    if (!payload) return '';
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(window.atob(normalized));
    return typeof decoded?.role === 'string' ? decoded.role : '';
  } catch (_err) {
    return '';
  }
}

export function AppProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [role, setRole] = useState(parseJwtRole(localStorage.getItem('token') || ''));
  const [output, setOutput] = useState('');
  const [examCode, setExamCode] = useState('');
  const [examId, setExamId] = useState('');
  const [examQuestions, setExamQuestions] = useState([]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      setRole(parseJwtRole(token));
    } else {
      localStorage.removeItem('token');
      setRole('');
    }
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      setToken,
      role,
      output,
      setOutput,
      examCode,
      setExamCode,
      examId,
      setExamId,
      examQuestions,
      setExamQuestions
    }),
    [token, role, output, examCode, examId, examQuestions]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}

