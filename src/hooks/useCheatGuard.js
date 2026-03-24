import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useApiAction } from './useApiAction';
import { useAppContext } from '../context/AppContext';

export function useCheatGuard() {
  const { examCode, token, examQuestions, setExamCode, setExamId, setExamQuestions } = useAppContext();
  const { callApi } = useApiAction();
  const navigate = useNavigate();
  const violationRef = useRef(0);
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (!token || !examCode) return undefined;
    violationRef.current = 0;
    cancelledRef.current = false;

    const cancelExam = async () => {
      if (cancelledRef.current) return;
      cancelledRef.current = true;
      toast.error('Exam cancelled due to repeated violations');
      const answers = examQuestions.map((q) => ({ examQuestionId: q.examQuestionId, selectedIndex: null }));
      await callApi('/exam/submit', 'POST', { examCode: Number(examCode), answers });
      setExamCode('');
      setExamId('');
      setExamQuestions([]);
      navigate('/');
    };

    const sendCheat = async (event) => {
      if (cancelledRef.current) return;
      violationRef.current += 1;
      if (violationRef.current <= 2) {
        toast.warn(`Warning ${violationRef.current}/2: suspicious activity detected`);
      }
      const data = await callApi('/exam/anti-cheat', 'POST', { examCode: Number(examCode), event });
      if (data?.autoSubmitted || violationRef.current >= 3) {
        await cancelExam();
      }
    };

    const onVisibility = () => document.hidden && sendCheat('tab_switch');
    const onBlur = () => sendCheat('window_blur');
    const onBack = () => sendCheat('back_navigation');
    const onContext = (e) => {
      e.preventDefault();
      sendCheat('devtools');
    };
    const onCopy = (e) => {
      e.preventDefault();
      sendCheat('devtools');
    };
    const onKey = (e) => {
      if (e.key === 'PrintScreen') sendCheat('screenshot');
      if (e.key === 'F12') sendCheat('devtools');
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('popstate', onBack);
    document.addEventListener('contextmenu', onContext);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCopy);
    window.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('popstate', onBack);
      document.removeEventListener('contextmenu', onContext);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCopy);
      window.removeEventListener('keydown', onKey);
    };
  }, [token, examCode, callApi, navigate, examQuestions, setExamCode, setExamId, setExamQuestions]);
}

