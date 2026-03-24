import { useCallback } from 'react';
import { apiRequest } from '../api/client';
import { useAppContext } from '../context/AppContext';

function sanitize(data) {
  if (!data || typeof data !== 'object') return data;
  const copy = JSON.parse(JSON.stringify(data));
  if (copy?.data?.token) {
    copy.data.token = '***hidden***';
  }
  return copy;
}

export function useApiAction() {
  const { token, setOutput } = useAppContext();

  const callApi = useCallback(async (path, method, body, useToken = true) => {
    try {
      const response = await apiRequest(path, method, body, useToken ? token : '');
      setOutput(JSON.stringify(sanitize(response), null, 2));
      return response.data;
    } catch (error) {
      setOutput(JSON.stringify({ error: String(error) }, null, 2));
      return null;
    }
  }, [token, setOutput]);

  return { callApi };
}

