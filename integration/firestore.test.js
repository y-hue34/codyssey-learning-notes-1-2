import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { initializeAuth, inMemoryPersistence, connectAuthEmulator, signInAnonymously } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, collection, addDoc, doc, getDocFromServer,
  getDocsFromServer, updateDoc, deleteDoc, serverTimestamp, terminate } from 'firebase/firestore';

if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST) {
  throw new Error('Run this test through Firebase Emulator Suite.');
}
const clients = [];
function client(name) {
  const app = initializeApp({ projectId: 'demo-codyssey', apiKey: 'demo-key',
    authDomain: 'demo-codyssey.firebaseapp.com', appId: 'demo-app' }, name);
  const auth = initializeAuth(app, { persistence: inMemoryPersistence });
  const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  connectAuthEmulator(auth, 'http://' + authHost, { disableWarnings: true });
  const db = getFirestore(app);
  const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
  connectFirestoreEmulator(db, host, Number(port));
  clients.push({ app, db });
  return { auth, db };
}
after(async () => {
  await Promise.all(clients.map(async ({ app, db }) => { await terminate(db); await deleteApp(app); }));
});

test('private notes support CRUD and reject other users and invalid writes', async () => {
  const owner = client('owner');
  const other = client('other');
  const { user } = await signInAnonymously(owner.auth);
  await signInAnonymously(other.auth);
  const notes = collection(owner.db, 'users', user.uid, 'notes');
  const data = { title: 'React 상태', content: 'useState 학습', category: 'React',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
  assert.equal((await getDocsFromServer(notes)).size, 0);
  const ref = await addDoc(notes, data);
  assert.equal((await getDocFromServer(ref)).data().title, data.title);
  assert.equal((await getDocsFromServer(notes)).size, 1);
  const forbidden = doc(other.db, 'users', user.uid, 'notes', ref.id);
  await assert.rejects(getDocFromServer(forbidden), { code: 'permission-denied' });
  await assert.rejects(deleteDoc(forbidden), { code: 'permission-denied' });
  await assert.rejects(addDoc(notes, { ...data, category: 'invalid' }), { code: 'permission-denied' });
  await updateDoc(ref, { title: '수정한 노트', updatedAt: serverTimestamp() });
  assert.equal((await getDocFromServer(ref)).data().title, '수정한 노트');
  await deleteDoc(ref);
  assert.equal((await getDocFromServer(ref)).exists(), false);
});
