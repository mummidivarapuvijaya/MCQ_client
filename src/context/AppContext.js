import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [output, setOutput] = useState('');
  const [examCode, setExamCode] = useState('');
  const [examId, setExamId] = useState('');
  const [examQuestions, setExamQuestions] = useState([]);

  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      setToken,
      output,
      setOutput,
      examCode,
      setExamCode,
      examId,
      setExamId,
      examQuestions,
      setExamQuestions
    }),
    [token, output, examCode, examId, examQuestions]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}

