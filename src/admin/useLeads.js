import { useEffect, useState } from 'react';
import { fetchLeads } from '../services/leads';

/** Loads leads; `reload` fetches them again. */
export default function useLeads() {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState({ leads: [], loading: true, error: '' });
  useEffect(() => {
    let alive = true;
    fetchLeads()
      .then((leads) => alive && setState({ leads, loading: false, error: '' }))
      .catch(() => alive && setState({ leads: [], loading: false, error: 'Could not load leads. Please try again.' }));
    return () => { alive = false; };
  }, [tick]);
  const reload = () => {
    setState((s) => ({ ...s, loading: true }));
    setTick((t) => t + 1);
  };
  return { ...state, reload };
}
