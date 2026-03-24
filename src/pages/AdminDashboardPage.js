import { useEffect, useState } from 'react';
import { useApiAction } from '../hooks/useApiAction';
import { useAppContext } from '../context/AppContext';

function StatCard({ label, value }) {
  return (
    <div className="feature-tile">
      <h5>{label}</h5>
      <p>{value}</p>
    </div>
  );
}

function AdminDashboardPage() {
  const { callApi } = useApiAction();
  const { token } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);

  const loadReport = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    const data = await callApi('/admin/exams/report', 'GET');
    if (!data) {
      setError('Unable to fetch report');
      setLoading(false);
      return;
    }
    if (data.error) {
      setError(data.error);
      setLoading(false);
      return;
    }
    setSummary(data.summary || null);
    setRecords(Array.isArray(data.records) ? data.records : []);
    setLoading(false);
  };

  useEffect(() => {
    loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <section className="card">
      <h2>Admin Exam Dashboard</h2>
      <button type="button" onClick={loadReport} disabled={!token || loading}>
        {loading ? 'Loading...' : 'Refresh Data'}
      </button>

      {error ? <p className="error-text mt-2">{error}</p> : null}

      {summary ? (
        <div className="feature-grid mt-3">
          <StatCard label="Total Exams" value={summary.totalExams} />
          <StatCard label="Submitted" value={summary.submittedExams} />
          <StatCard label="Ongoing" value={summary.ongoingExams} />
          <StatCard label="Passed" value={summary.passedCount} />
          <StatCard label="Failed" value={summary.failedCount} />
          <StatCard label="Average %" value={summary.averagePercentage} />
        </div>
      ) : null}

      <div className="table-wrap mt-3">
        <table className="result-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Course</th>
              <th>Status</th>
              <th>Correct</th>
              <th>Wrong</th>
              <th>Unanswered</th>
              <th>Percentage</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan="9">No exam records found</td>
              </tr>
            ) : (
              records.map((item) => (
                <tr key={item.examId}>
                  <td>{item.student?.name || '-'}</td>
                  <td>{item.student?.email || '-'}</td>
                  <td>{item.course?.name || '-'}</td>
                  <td>{item.status}</td>
                  <td>{item.result?.correct ?? 0}</td>
                  <td>{item.result?.wrong ?? 0}</td>
                  <td>{item.result?.unanswered ?? 0}</td>
                  <td>{item.result?.percentage ?? 0}</td>
                  <td>{item.result?.pass ? 'Pass' : 'Fail'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default AdminDashboardPage;
