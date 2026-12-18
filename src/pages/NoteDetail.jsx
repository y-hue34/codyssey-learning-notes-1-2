import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useNoteDetail, getRequestMessage } from '../hooks/useNotes';
import { useNotesContext } from '../components/NotesContext';
import { ActionLink, Button, CategoryBadge, EmptyState, ErrorState, LoadingState } from '../components/UI';
import { formatDate } from '../lib/notes';

export default function NoteDetail() {
  const { id } = useParams();
  const { note, loading, error, retry } = useNoteDetail(id);
  const { remove, notify } = useNotesContext();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  async function deleteNote() {
    setBusy(true); setDeleteError('');
    try { await remove(id); notify('노트를 삭제했습니다.'); navigate('/notes'); }
    catch (err) { setDeleteError(getRequestMessage(err)); }
    finally { setBusy(false); }
  }
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!note) return <EmptyState title="노트를 찾을 수 없습니다."><ActionLink to="/notes">목록으로</ActionLink></EmptyState>;
  return <article className="detail-panel">
    <div className="card-top"><CategoryBadge category={note.category} /><span className="date">{formatDate(note.updatedAt)}</span></div>
    <h1>{note.title}</h1><div className="detail-content">{note.content}</div>
    <div className="form-actions"><ActionLink to="/notes" variant="ghost">목록</ActionLink>
      <ActionLink to={'/notes/' + id + '/edit'} variant="secondary">수정</ActionLink>
      <Button variant="danger" onClick={() => setConfirming(true)}>삭제</Button></div>
    {confirming && <div className="confirm-box" role="alert"><p>이 노트를 삭제할까요? 삭제 후에는 복구할 수 없습니다.</p>
      {deleteError && <p className="field-error">{deleteError}</p>}
      <div className="form-actions"><Button variant="secondary" disabled={busy} onClick={() => setConfirming(false)}>취소</Button>
        <Button variant="danger" disabled={busy} onClick={deleteNote}>{busy ? '삭제 중…' : '삭제 확인'}</Button></div></div>}
  </article>;
}
