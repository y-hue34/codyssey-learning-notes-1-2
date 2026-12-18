import { useCallback, useEffect, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { configured, db, ensureSession } from '../lib/firebase';
import { normalizeNote } from '../lib/notes';
import { assertOnline } from '../lib/network';

function message(error) {
  if (error?.code === 'offline') return '인터넷 연결을 확인한 후 다시 시도해 주세요.';
  if (!configured) return 'Firebase 환경변수가 설정되지 않았습니다. README의 설정 방법을 확인해 주세요.';
  if (error?.code === 'permission-denied' || error?.code === 'firestore/permission-denied') return '데이터 접근 권한이 없습니다. 잠시 후 다시 시도해 주세요.';
  if (error?.code === 'auth/operation-not-allowed') return 'Firebase 익명 로그인이 활성화되지 않았습니다.';
  return '요청에 실패했습니다. 네트워크를 확인하고 다시 시도해 주세요.';
}

export function useNotes() {
  const [state, setState] = useState({ loading: true, error: '', notes: [], uid: '' });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(n => n + 1), []);

  useEffect(() => {
    let active = true;
    let unsubscribe;
    setState({ loading: true, error: '', notes: [], uid: '' });
    ensureSession().then(user => {
      if (!active) return;
      const notesQuery = query(collection(db, 'users', user.uid, 'notes'), orderBy('updatedAt', 'desc'));
      unsubscribe = onSnapshot(notesQuery, snapshot => {
        if (active) setState({
          loading: false, error: '', uid: user.uid,
          notes: snapshot.docs.map(item => ({ id: item.id, ...item.data() })),
        });
      }, error => {
        if (active) setState({ loading: false, error: message(error), notes: [], uid: user.uid });
      });
    }).catch(error => {
      if (active) setState({ loading: false, error: message(error), notes: [], uid: '' });
    });
    return () => { active = false; unsubscribe?.(); };
  }, [attempt]);

  const create = useCallback(async values => {
    assertOnline();
    const user = await ensureSession();
    const result = await addDoc(collection(db, 'users', user.uid, 'notes'), {
      ...normalizeNote(values), createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    return result.id;
  }, []);
  const update = useCallback(async (id, values) => {
    assertOnline();
    const user = await ensureSession();
    await updateDoc(doc(db, 'users', user.uid, 'notes', id), {
      ...normalizeNote(values), updatedAt: serverTimestamp(),
    });
  }, []);
  const remove = useCallback(async id => {
    assertOnline();
    const user = await ensureSession();
    await deleteDoc(doc(db, 'users', user.uid, 'notes', id));
  }, []);
  return { ...state, retry, create, update, remove };
}

export function useNoteDetail(id) {
  const [state, setState] = useState({ loading: true, error: '', note: null });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt(n => n + 1), []);
  useEffect(() => {
    let active = true;
    let unsubscribe;
    setState({ loading: true, error: '', note: null });
    ensureSession().then(user => {
      if (!active) return;
      unsubscribe = onSnapshot(doc(db, 'users', user.uid, 'notes', id), snapshot => {
        if (active) setState({ loading: false, error: '', note: snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null });
      }, error => {
        if (active) setState({ loading: false, error: message(error), note: null });
      });
    }).catch(error => {
      if (active) setState({ loading: false, error: message(error), note: null });
    });
    return () => { active = false; unsubscribe?.(); };
  }, [id, attempt]);
  return { ...state, retry };
}

export function getRequestMessage(error) { return message(error); }
