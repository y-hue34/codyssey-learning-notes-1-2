import { useNotesContext } from '../components/NotesContext';
import { ActionLink, EmptyState, ErrorState, LoadingState, NoteList } from '../components/UI';

export default function Home() {
  const { notes, loading, error, retry } = useNotesContext();
  return <>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">YOUR LEARNING SPACE</p>
        <h1>배운 것을 기록하고<br />다시 발견하세요.</h1>
        <p>작은 배움도 한곳에 모으면 나만의 지식이 됩니다.</p>
        <div className="hero-actions"><ActionLink to="/notes/new">+ 새 노트 작성</ActionLink>
          <ActionLink to="/notes" variant="secondary">노트 둘러보기</ActionLink></div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="art-sheet"><i /><i /><i /><i /></div><span className="art-dot" /></div>
    </section>
    <section className="section"><div className="section-heading"><div><p className="eyebrow">RECENT NOTES</p><h2>최근 노트</h2></div>
      <ActionLink to="/notes" variant="ghost">전체 보기 →</ActionLink></div>
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={retry} /> :
        notes.length ? <NoteList notes={notes.slice(0, 3)} /> :
          <EmptyState description="첫 노트를 작성해 보세요."><ActionLink to="/notes/new">노트 작성</ActionLink></EmptyState>}
    </section>
  </>;
}
