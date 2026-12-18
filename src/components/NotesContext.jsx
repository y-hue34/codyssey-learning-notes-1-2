import { createContext, useContext, useEffect, useState } from 'react';
import { useNotes } from '../hooks/useNotes';

const NotesContext = createContext(null);
export function NotesProvider({ children }) {
  const notes = useNotes();
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  return <NotesContext.Provider value={{ ...notes, notify: setToast }}>
    {children}
    {toast && <div className="toast" role="status">{toast}</div>}
  </NotesContext.Provider>;
}
export function useNotesContext() { return useContext(NotesContext); }
