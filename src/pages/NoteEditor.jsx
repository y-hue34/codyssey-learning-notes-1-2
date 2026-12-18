import { useNavigate, useParams } from 'react-router-dom';
import { useNoteDetail } from '../hooks/useNotes';
import { useNotesContext } from '../components/NotesContext';
import { NoteForm } from '../components/NoteForm';
import { ActionLink, EmptyState, ErrorState, LoadingState, PageHeading } from '../components/UI';

export function NewNote() {
  const { create, notify } = useNotesContext();
  const navigate = useNavigate();
  async function save(values) {
    const id = await create(values);
    notify('새 노트를 저장했습니다.');
    navigate('/notes/' + id);
  }
  return <><PageHeading eyebrow="NEW NOTE" title="새 노트 작성" description="배운 내용을 기록해 보세요." />
    <NoteForm onSubmit={save} onCancel={() => navigate('/notes')} /></>;
}

export function EditNote() {
  const { id } = useParams();
  const { note, loading, error, retry } = useNoteDetail(id);
  const { update, notify } = useNotesContext();
  const navigate = useNavigate();
  async function save(values) {
    await update(id, values);
    notify('노트를 수정했습니다.');
    navigate('/notes/' + id);
  }
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!note) return <EmptyState title="노트를 찾을 수 없습니다."><ActionLink to="/notes">목록으로</ActionLink></EmptyState>;
  return <><PageHeading eyebrow="EDIT NOTE" title="노트 수정" description="기록을 업데이트하세요." />
    <NoteForm key={id} initial={{ title: note.title, content: note.content, category: note.category }}
      onSubmit={save} onCancel={() => navigate('/notes/' + id)} /></>;
}
