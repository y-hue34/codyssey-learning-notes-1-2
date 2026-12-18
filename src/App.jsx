import { Route, Routes } from 'react-router-dom';
import { NotesProvider } from './components/NotesContext';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Notes from './pages/Notes';
import NoteDetail from './pages/NoteDetail';
import { NewNote, EditNote } from './pages/NoteEditor';
import About from './pages/About';
import NotFound from './pages/NotFound';

export function AppRoutes() {
  return <NotesProvider><Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="notes" element={<Notes />} />
      <Route path="notes/new" element={<NewNote />} />
      <Route path="notes/:id" element={<NoteDetail />} />
      <Route path="notes/:id/edit" element={<EditNote />} />
      <Route path="about" element={<About />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes></NotesProvider>;
}
