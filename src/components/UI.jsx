import { Link } from 'react-router-dom';
import { formatDate } from '../lib/notes';

export function Button({ children, variant = 'primary', className = '', ...props }) {
  return <button className={'button button--' + variant + ' ' + className} {...props}>{children}</button>;
}
export function ActionLink({ to, children, variant = 'primary' }) {
  return <Link className={'button button--' + variant} to={to}>{children}</Link>;
}
export function PageHeading({ eyebrow, title, description, children }) {
  return <div className="page-heading">
    <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p className="muted">{description}</p>}</div>
    {children}
  </div>;
}
export function LoadingState({ label = '노트를 불러오는 중입니다.' }) {
  return <div className="state-box" role="status"><span className="spinner" aria-hidden="true" /><p>{label}</p></div>;
}
export function ErrorState({ message, onRetry }) {
  return <div className="state-box state-error" role="alert"><strong>요청을 완료하지 못했습니다</strong>
    <p>{message}</p>{onRetry && <Button variant="secondary" onClick={onRetry}>다시 시도</Button>}</div>;
}
export function EmptyState({ title = '표시할 노트가 없습니다.', description, children }) {
  return <div className="state-box"><span className="empty-icon" aria-hidden="true">✎</span>
    <strong>{title}</strong>{description && <p>{description}</p>}{children}</div>;
}
export function CategoryBadge({ category }) {
  return <span className="badge">{category}</span>;
}
export function NoteCard({ note }) {
  return <Link to={'/notes/' + note.id} className="note-card">
    <div className="card-top"><CategoryBadge category={note.category} /><span className="date">{formatDate(note.updatedAt)}</span></div>
    <h3>{note.title}</h3><p>{note.content}</p><span className="card-arrow" aria-hidden="true">↗</span>
  </Link>;
}
export function NoteList({ notes }) {
  return <div className="note-grid">{notes.map(note => <NoteCard key={note.id} note={note} />)}</div>;
}
export function SearchField({ value, onChange }) {
  return <label className="search-field"><span className="sr-only">노트 검색</span>
    <input type="search" placeholder="제목이나 내용 검색" value={value} onChange={event => onChange(event.target.value)} /></label>;
}
export function CategoryFilter({ value, options, onChange }) {
  return <div className="filters" aria-label="분류 필터">{options.map(option =>
    <button key={option} type="button" className={option === value ? 'filter active' : 'filter'}
      aria-pressed={option === value} onClick={() => onChange(option)}>{option}</button>)}</div>;
}
export function Field({ label, id, error, children, hint }) {
  return <div className="field"><label htmlFor={id}>{label}</label>{children}
    {error && <span id={id + '-error'} className="field-error" role="alert">{error}</span>}
    {hint && <small className="muted">{hint}</small>}</div>;
}
