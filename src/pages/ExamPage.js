import { useState } from 'react';
import { toast } from 'react-toastify';
import { useApiAction } from '../hooks/useApiAction';
import { useAppContext } from '../context/AppContext';
import { useCheatGuard } from '../hooks/useCheatGuard';

const LANGUAGE_OPTIONS = [
  { code: 1001, label: 'JavaScript' },
  { code: 1002, label: 'Python' },
  { code: 1003, label: 'Java' },
  { code: 1004, label: 'C++' },
  { code: 1005, label: 'SQL' },
  { code: 1006, label: 'Aptitude' }
];

function ExamPage() {
  const { callApi } = useApiAction();
  const { token, examCode, setExamCode, examId, setExamId, examQuestions, setExamQuestions } = useAppContext();
  const [startForm, setStartForm] = useState({ courseCode: 101, languageCodes: LANGUAGE_OPTIONS.map((l) => l.code) });
  const [startSummary, setStartSummary] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  useCheatGuard();

  const onStart = async (e) => {
    e.preventDefault();
    const languageCodes = startForm.languageCodes;
    if (languageCodes.length !== 6 || !termsAccepted || !cameraReady) return;
    const data = await callApi('/exam/start', 'POST', { courseCode: Number(startForm.courseCode), languageCodes });
    if (data?.examCode) setExamCode(String(data.examCode));
    if (data?.examId) setExamId(String(data.examId));
    if (Array.isArray(data?.questions)) {
      setExamQuestions(data.questions);
      setSelectedAnswers({});
      setStartSummary({
        totalQuestions: data.questions.length,
        examCode: data.examCode,
        examId: data.examId
      });
      setSubmitResult(null);
    }
  };

  const onSubmit = async () => {
    const answers = examQuestions.map((q) => ({
      examQuestionId: q.examQuestionId,
      selectedIndex: selectedAnswers[q.examQuestionId] ?? null
    }));
    const data = await callApi('/exam/submit', 'POST', { examCode: Number(examCode), answers });
    if (data && !data.error) {
      setSubmitResult(data);
      setExamCode('');
      setExamId('');
      setExamQuestions([]);
    }
  };

  const onSelectOption = (examQuestionId, optionIndex) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [examQuestionId]: optionIndex
    }));
  };

  const onResetExamUi = () => {
    setExamCode('');
    setExamId('');
    setExamQuestions([]);
    setSelectedAnswers({});
    setStartSummary(null);
    setSubmitResult(null);
    setTermsAccepted(false);
    setCameraReady(false);
  };

  const onToggleLanguage = (code) => {
    setStartForm((prev) => {
      const alreadySelected = prev.languageCodes.includes(code);
      if (alreadySelected) {
        return { ...prev, languageCodes: prev.languageCodes.filter((value) => value !== code) };
      }
      if (prev.languageCodes.length >= 6) {
        return prev;
      }
      return { ...prev, languageCodes: [...prev.languageCodes, code] };
    });
  };

  const onRequestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setCameraReady(true);
      toast.success('Camera and microphone permission granted');
    } catch (_error) {
      setCameraReady(false);
      toast.error('Camera and microphone permissions are required to start exam');
    }
  };

  return (
    <section className="card">
      <h2>Exam</h2>
      <div className="card mt-2">
        <h5>Terms & Conditions (Mandatory)</h5>
        <ul className="rule-list compact">
          <li>You must keep camera and microphone enabled during the exam.</li>
          <li>Do not switch tabs, minimize window, or use back navigation.</li>
          <li>Copy, cut, right-click, inspect and devtools are prohibited.</li>
          <li>Cheating events can auto-submit your exam.</li>
        </ul>
        <label className="d-flex align-items-center gap-2 mt-2">
          <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />
          <span>I accept these exam terms and conditions</span>
        </label>
        <div className="row mt-2">
          <button type="button" onClick={onRequestCameraPermission}>Allow Camera & Mic</button>
          <div><strong>Camera/Mic Status:</strong> {cameraReady ? 'Allowed' : 'Not Allowed'}</div>
        </div>
      </div>
      <form onSubmit={onStart} className="grid">
        <input placeholder="Enter course code (e.g., 101)" type="number" value={startForm.courseCode} onChange={(e) => setStartForm({ ...startForm, courseCode: Number(e.target.value) })} />
        <div className="language-grid">
          {LANGUAGE_OPTIONS.map((language) => (
            <label key={language.code} className="language-item">
              <input
                type="checkbox"
                checked={startForm.languageCodes.includes(language.code)}
                onChange={() => onToggleLanguage(language.code)}
              />
              <span>{language.label} ({language.code})</span>
            </label>
          ))}
        </div>
        <div><strong>Selected:</strong> {startForm.languageCodes.length}/6</div>
        <button type="submit" disabled={!token || startForm.languageCodes.length !== 6 || !termsAccepted || !cameraReady}>Start Exam</button>
      </form>
      <div className="row">
        <div className="card p-2"><strong>Exam Code:</strong> {examCode || '-'}</div>
        <div className="card p-2"><strong>Exam Id:</strong> {examId || '-'}</div>
      </div>
      <div className="row">
        <button type="button" disabled={!examCode} onClick={onSubmit}>Submit</button>
        <button type="button" className="btn btn-outline-secondary" onClick={onResetExamUi}>Reset Exam UI</button>
      </div>
      {startSummary ? (
        <div className="mt-3">
          <h5>Exam Started</h5>
          <div><strong>Exam Code:</strong> {startSummary.examCode}</div>
          <div><strong>Total Questions:</strong> {startSummary.totalQuestions}</div>
          <div><strong>Monitoring:</strong> Active (tab/blur/copy/right-click/devtools/screenshot)</div>
          <div><strong>Policy:</strong> Repeated violations will auto-submit exam.</div>
        </div>
      ) : null}
      {examQuestions.length > 0 && !submitResult ? (
        <div className="mt-3">
          <h5>Questions</h5>
          {examQuestions.map((q, idx) => (
            <div key={q.examQuestionId} className="card mt-2">
              <div><strong>Q{idx + 1}.</strong> {q.text}</div>
              <div className="mt-2 d-grid gap-2">
                {q.options.map((opt, optionIndex) => (
                  <label key={`${q.examQuestionId}-${optionIndex}`} className="d-flex align-items-center gap-2">
                    <input
                      type="radio"
                      name={`question-${q.examQuestionId}`}
                      checked={selectedAnswers[q.examQuestionId] === optionIndex}
                      onChange={() => onSelectOption(q.examQuestionId, optionIndex)}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
      {submitResult ? (
        <div className="mt-3">
          <h5>Result</h5>
          <div><strong>Correct:</strong> {submitResult.correct}</div>
          <div><strong>Wrong:</strong> {submitResult.wrong}</div>
          <div><strong>Unanswered:</strong> {submitResult.unanswered}</div>
          <div><strong>Percentage:</strong> {submitResult.percentage}%</div>
          <div><strong>Pass:</strong> {String(submitResult.pass)}</div>
        </div>
      ) : null}
    </section>
  );
}

export default ExamPage;

