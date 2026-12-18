export const CATEGORIES = ['React', 'JavaScript', 'CSS', '기타'];

export function validateNote(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = '제목을 입력해 주세요.';
  else if (values.title.trim().length > 80) errors.title = '제목은 80자까지 입력할 수 있습니다.';
  if (!values.content.trim()) errors.content = '내용을 입력해 주세요.';
  else if (values.content.trim().length > 5000) errors.content = '내용은 5,000자까지 입력할 수 있습니다.';
  if (!CATEGORIES.includes(values.category)) errors.category = '분류를 선택해 주세요.';
  return errors;
}

export function normalizeNote(values) {
  return { title: values.title.trim(), content: values.content.trim(), category: values.category };
}

export function filterNotes(notes, query, category) {
  const term = query.trim().toLocaleLowerCase();
  return notes.filter(note =>
    (category === '전체' || note.category === category) &&
    (!term || (note.title + ' ' + note.content).toLocaleLowerCase().includes(term))
  );
}

export function formatDate(timestamp) {
  const date = timestamp?.toDate ? timestamp.toDate() : timestamp ? new Date(timestamp) : null;
  return date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }).format(date)
    : '저장 중';
}
