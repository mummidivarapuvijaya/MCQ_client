import { useState } from 'react';
import { useApiAction } from '../hooks/useApiAction';
import { useAppContext } from '../context/AppContext';
import { useCheatGuard } from '../hooks/useCheatGuard';

function ExamPage() {
  const { callApi } = useApiAction();
  const { token, examCode, setExamCode, examId, setExamId, examQuestions, setExamQuestions } = useAppContext();
  const [startForm, setStartForm] = useState({ courseCode: 101, languageCodes: '1001,1002,1003,1004,1005,1006' });
  const [startSummary, setStartSummary] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  useCheatGuard();

  const onStart = async (e) => {
    e.preventDefault();
    const languageCodes = startForm.languageCodes
      .split(',')
      .map((v) => Number(v.trim()))
      .filter((n) => Number.isFinite(n));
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
    if (data && !data.error) setSubmitResult(data);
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
  };

  return (
    <section className="card">
      <h2>Exam</h2>
      <form onSubmit={onStart} className="grid">
        <input placeholder="courseCode" type="number" value={startForm.courseCode} onChange={(e) => setStartForm({ ...startForm, courseCode: Number(e.target.value) })} />
        <input placeholder="languageCodes comma separated" value={startForm.languageCodes} onChange={(e) => setStartForm({ ...startForm, languageCodes: e.target.value })} />
        <button type="submit" disabled={!token}>Start Exam</button>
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
          <div><strong>Monitoring:</strong> Active (tab/blur/copy/right-click/devtools)</div>
          <div><strong>Policy:</strong> 2 warnings, then exam auto-cancel.</div>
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

