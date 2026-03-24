import { useAppContext } from '../context/AppContext';

function OutputPanel() {
  const { output } = useAppContext();
  return (
    <section className="card">
      <h2>Output</h2>
      <pre>{output || 'No response (token is hidden in output)'}</pre>
    </section>
  );
}

export default OutputPanel;

