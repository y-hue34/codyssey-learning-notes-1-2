import { useState } from 'react';
import { CATEGORIES, validateNote } from '../lib/notes';
import { Button, Field } from './UI';

export function NoteForm({ initial, onSubmit, onCancel }) {
  const [values, setValues] = useState(initial || { title: '', category: 'React', content: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [requestError, setRequestError] = useState('');
  function change(event) {
    const { name, value } = event.target;
    setValues(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: '' }));
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const nextErrors = validateNote(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setBusy(true); setRequestError('');
    try { await onSubmit(values); }
    catch (error) {
      setRequestError(error?.code === 'offline'
        ? '인터넷 연결을 확인한 후 다시 저장해 주세요.'
        : '저장에 실패했습니다. 네트워크를 확인하고 다시 시도해 주세요.');
    }
    finally { setBusy(false); }
  }
  return <form className="form-panel" onSubmit={submit} noValidate>
    <Field label="제목" id="title" error={errors.title} hint="최대 80자">
      <input id="title" name="title" value={values.title} onChange={change} maxLength={80}
        aria-invalid={!!errors.title} aria-describedby={errors.title ? 'title-error' : undefined} placeholder="오늘 배운 내용을 한 줄로" />
    </Field>
    <Field label="분류" id="category" error={errors.category}>
      <select id="category" name="category" value={values.category} onChange={change} aria-invalid={!!errors.category}>
        {CATEGORIES.map(category => <option key={category}>{category}</option>)}
      </select>
    </Field>
    <Field label="내용" id="content" error={errors.content} hint={values.content.length + ' / 5,000자'}>
      <textarea id="content" name="content" value={values.content} onChange={change} maxLength={5000} rows={9}
        aria-invalid={!!errors.content} aria-describedby={errors.content ? 'content-error' : undefined} placeholder="배운 점과 다음에 해볼 일을 적어 보세요." />
    </Field>
    {requestError && <p className="field-error" role="alert">{requestError}</p>}
    <div className="form-actions"><Button type="button" variant="secondary" onClick={onCancel} disabled={busy}>취소</Button>
      <Button type="submit" disabled={busy}>{busy ? '저장 중…' : '저장하기'}</Button></div>
  </form>;
}
