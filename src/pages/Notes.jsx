import { useMemo, useState } from 'react';
import { useNotesContext } from '../components/NotesContext';
import { ActionLink, CategoryFilter, EmptyState, ErrorState, LoadingState, NoteList, PageHeading, SearchField } from '../components/UI';
import { CATEGORIES, filterNotes } from '../lib/notes';

export default function Notes() {
  const { notes, loading, error, retry } = useNotesContext();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('전체');
  const filtered = useMemo(() => filterNotes(notes, query, category), [notes, query, category]);
  return <>
    <PageHeading eyebrow="NOTE LIBRARY" title="노트 목록" description="기록을 검색하고 분류별로 살펴보세요.">
      <ActionLink to="/notes/new">+ 새 노트</ActionLink>
    </PageHeading>
    <div className="toolbar"><SearchField value={query} onChange={setQuery} />
      <CategoryFilter value={category} options={['전체', ...CATEGORIES]} onChange={setCategory} /></div>
    {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={retry} /> :
      filtered.length ? <><p className="result-count">총 {filtered.length}개</p><NoteList notes={filtered} /></> :
        <EmptyState title={notes.length ? '검색 결과가 없습니다.' : '표시할 노트가 없습니다.'}
          description={notes.length ? '검색어나 분류를 바꿔 보세요.' : '새 노트를 작성해 보세요.'}>
          {!notes.length && <ActionLink to="/notes/new">노트 작성</ActionLink>}
        </EmptyState>}
  </>;
}
