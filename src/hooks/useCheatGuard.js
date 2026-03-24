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
  const cameraStreamRef = useRef(null);
  const cameraCheckRef = useRef(null);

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
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((track) => track.stop());
        cameraStreamRef.current = null;
      }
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

    const setupCameraMonitor = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        cameraStreamRef.current = stream;
        cameraCheckRef.current = window.setInterval(() => {
          const videoTrack = stream.getVideoTracks()[0];
          const audioTrack = stream.getAudioTracks()[0];
          if (
            !videoTrack ||
            videoTrack.readyState !== 'live' ||
            !videoTrack.enabled ||
            !audioTrack ||
            audioTrack.readyState !== 'live' ||
            !audioTrack.enabled
          ) {
            sendCheat('no_camera');
          }
        }, 8000);
      } catch (_error) {
        toast.warn('Camera and microphone access are required during exam');
        sendCheat('no_camera');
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
      if (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) {
        e.preventDefault();
        sendCheat('devtools');
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'u') {
        e.preventDefault();
        sendCheat('devtools');
      }
    };

    setupCameraMonitor();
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
      if (cameraCheckRef.current) {
        window.clearInterval(cameraCheckRef.current);
        cameraCheckRef.current = null;
      }
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((track) => track.stop());
        cameraStreamRef.current = null;
      }
    };
  }, [token, examCode, callApi, navigate, examQuestions, setExamCode, setExamId, setExamQuestions]);
}

