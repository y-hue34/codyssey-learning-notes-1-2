# 배움노트 · Learning Notes

학습 기록을 등록하고 검색·조회·수정·삭제하는 React SPA입니다. Firebase Authentication의 익명 계정으로 브라우저를 구분하고 Cloud Firestore에 노트를 저장합니다.

| 결과물 | 주소 |
| --- | --- |
| 공개 배포 | [배움노트](https://codyssey-notes-mxspg8fk-0wxx.web.app) |
| 소스 코드 | [GitHub 저장소](https://github.com/y-hue34/codyssey-learning-notes-1-2) |
| 실제 CRUD 실행 증거 | [배포 사이트 검증 기록과 화면 캡처](docs/live-verification.md) |

## 배포 사이트 검증

공개 URL에 새 브라우저 세션으로 접속해 노트를 등록하고 상세를 새로고침했습니다. 목록에서 노트를 열어 수정한 뒤 삭제했으며, 각 단계의 화면과 성공 알림을 캡처했습니다. 검증에는 테스트용 문구만 사용했습니다.

| 동작 | 화면 증거 |
| --- | --- |
| 등록 | [입력 폼](docs/screenshots/01-create-form.png) · [저장 성공과 상세](docs/screenshots/02-created-detail.png) |
| 조회 | [목록](docs/screenshots/03-list.png) · [상세](docs/screenshots/02-created-detail.png) |
| 수정 | [수정 폼](docs/screenshots/04-edit-form.png) · [수정 성공과 상세](docs/screenshots/05-updated-detail.png) |
| 삭제 | [삭제 확인](docs/screenshots/06-delete-confirmation.png) · [삭제 성공과 빈 목록](docs/screenshots/07-deleted-list.png) |

![실제 배포 사이트에서 노트 등록 후 상세 화면과 저장 알림](docs/screenshots/02-created-detail.png)

### 검증 재현

아래 명령은 실제 공개 사이트에 익명 세션을 만들고 테스트용 노트를 등록·수정·삭제합니다. 캡처와 검증 기록을 `docs`에 다시 저장합니다.

~~~sh
pnpm exec playwright install chromium
pnpm evidence:live
~~~

기존 Chrome을 사용하려면 `CHROME_EXECUTABLE_PATH`에 실행 파일 경로를 지정합니다. 스크립트는 `scripts/capture-live-evidence.mjs`에 있습니다.

## 기술 스택

React 18, React Router 6, Vite, JavaScript, CSS, Firebase Authentication, Cloud Firestore, Firebase Hosting, Node.js 테스트 러너, Playwright를 사용합니다.

## 로컬 실행

Node.js 24와 pnpm 11.25.0을 준비합니다. 의존성을 설치하고 환경변수 파일을 복사합니다.

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
cp .env.example .env
~~~

Windows PowerShell에서는 `Copy-Item .env.example .env`를 사용합니다. `.env`에 본인의 Firebase 웹 앱 설정을 입력한 다음 실행합니다.

~~~sh
pnpm dev
pnpm test
pnpm build
pnpm preview
~~~

## 라우팅과 CRUD 흐름

`src/App.jsx`에서 `Routes`와 `Route`로 화면을 연결합니다. `BrowserRouter`는 `src/main.jsx`에 있고, Firebase Hosting은 `firebase.json`의 재작성 설정으로 직접 접근과 새로고침을 지원합니다. `Layout`의 헤더는 모든 페이지에 적용됩니다.

| 경로 | 페이지 컴포넌트 | 화면과 이동 |
| --- | --- | --- |
| `/` | `Home` | 최근 노트, 목록과 등록으로 이동 |
| `/notes` | `Notes` | 목록, 검색, 분류 필터와 상세 링크 |
| `/notes/new` | `NewNote` | 등록 폼에서 저장 성공 후 `/notes/:id`로 이동 |
| `/notes/:id` | `NoteDetail` | URL의 `id`로 상세 조회, 수정과 삭제로 연결 |
| `/notes/:id/edit` | `EditNote` | 기존 값을 불러와 수정하고 성공 후 상세로 이동 |
| `/about` | `About` | 서비스 사용법과 익명 계정 안내 |
| `*` | `NotFound` | 잘못된 주소에서 홈으로 이동 |

상세 화면에서 삭제를 확인하면 Firestore 문서를 삭제하고 목록으로 이동합니다. 실시간 구독이 목록을 갱신합니다. 등록과 수정도 같은 노트 문서에 저장하며 성공 알림을 표시합니다.

## 폴더와 컴포넌트

| 위치 | 책임과 파일 예시 |
| --- | --- |
| `src/pages` | 라우트별 화면을 구성합니다. `Notes.jsx`, `NoteDetail.jsx`, `NoteEditor.jsx` |
| `src/components` | 재사용 UI, 공통 레이아웃과 컨텍스트를 제공합니다. `UI.jsx`, `NoteForm.jsx`, `NotesContext.jsx` |
| `src/hooks` | 구독, CRUD, 연결 상태를 관리합니다. `useNotes.js`, `useOnlineStatus.js` |
| `src/lib` | Firebase 초기화, 검증, 검색과 네트워크 유틸을 둡니다. `firebase.js`, `notes.js`, `network.js` |

UI는 역할과 재사용 범위에 따라 나눴습니다. 아래 컴포넌트는 props에 따라 표시나 동작이 달라집니다.

| 컴포넌트 | 주요 props | 사용 화면 |
| --- | --- | --- |
| `Button` | `variant`, `onClick`, `disabled` | 폼, 상세, 오류 재시도 |
| `ActionLink` | `to`, `variant`, `children` | 홈, 목록, 상세, 소개 |
| `PageHeading` | `title`, `eyebrow`, `description` | 목록, 등록, 수정, 소개 |
| `LoadingState` | `label` | 홈, 목록, 상세, 수정 |
| `ErrorState` | `message`, `onRetry` | 홈, 목록, 상세, 수정 |
| `EmptyState` | `title`, `description`, `children` | 빈 목록, 검색 결과 없음, 없는 노트, 404 |
| `CategoryBadge` | `category` | 노트 카드, 상세 |
| `NoteCard` | `note` | 홈과 목록의 노트 카드 |
| `NoteList` | `notes` | 홈과 목록 |
| `SearchField` | `value`, `onChange` | 목록 검색 |
| `CategoryFilter` | `value`, `options`, `onChange` | 목록 분류 선택 |
| `Field` | `id`, `label`, `error`, `hint` | 등록·수정 폼의 필드 |
| `NoteForm` | `initial`, `onSubmit`, `onCancel` | 등록·수정 폼 |

## React 상태와 이벤트

| 상태 소유 위치 | 상태와 렌더링 변화 |
| --- | --- |
| `Notes` | 검색어와 분류를 `useState`로 관리합니다. 입력이나 필터 클릭 시 `useMemo`가 목록을 다시 계산합니다. |
| `NoteForm` | 제목·내용·분류를 controlled input으로 관리합니다. 입력하면 값과 글자 수가 바뀌고, 제출하면 필드 오류 또는 저장 중 버튼이 표시됩니다. |
| `NotesProvider` | 목록 데이터와 알림을 공유합니다. 저장·수정·삭제 성공 시 알림 상태가 바뀌어 화면에 표시됩니다. |
| `NoteDetail` | 삭제 확인 여부와 진행 상태를 관리합니다. 삭제 버튼을 누르면 확인 UI가 나타납니다. |
| `useNotes`, `useNoteDetail` | 원격 데이터, 로딩, 오류 상태를 관리합니다. 스냅샷이 바뀌면 목록과 상세가 갱신됩니다. |

props는 부모가 자식에게 값과 이벤트 함수를 전달하는 통로입니다. 예를 들어 `Notes`가 `SearchField`에 `value`와 `onChange`를 전달하면 입력 이벤트가 부모 상태를 바꿉니다. `NoteForm`은 입력 상태를 직접 소유하고 등록·수정 동작은 부모가 전달한 `onSubmit`으로 실행합니다.

### 폼 검증과 제출

제목은 필수이며 최대 80자, 내용은 필수이며 최대 5,000자입니다. 분류는 정해진 값 중 하나를 선택합니다. `validateNote`가 필드별 오류를 반환하면 `Field`가 입력 근처에 안내하고 제출을 중단합니다. 유효하면 버튼이 비활성화되고 `저장 중…`을 표시합니다. 요청이 실패하면 오류를 표시하고 입력값은 유지합니다. 오프라인 상태에서 제출하면 연결 확인 안내를 표시합니다.

### 비동기 조회와 useEffect

`useNotes`를 컨텍스트에 둬 여러 페이지가 같은 목록 상태를 사용하게 했습니다. 상세는 `useNoteDetail(id)`로 분리해 다른 노트로 이동할 때 해당 문서의 구독만 바뀌도록 했습니다.

`useNotes`의 의존성 배열은 `[attempt]`, `useNoteDetail`은 `[id, attempt]`입니다. 처음 화면이 연결되면 인증 후 구독을 시작합니다. 재시도를 누르면 `attempt`가 증가해 다시 구독하고, 상세 URL의 `id`가 바뀌어도 이전 구독을 해제한 뒤 새 문서를 구독합니다. 컴포넌트가 사라질 때도 정리 함수에서 `unsubscribe`를 호출합니다.

| 화면 | 로딩 | 성공·빈 상태 | 실패 |
| --- | --- | --- | --- |
| 홈·목록 | `LoadingState` | 카드 또는 `EmptyState` | `ErrorState`와 다시 시도 |
| 상세·수정 | `LoadingState` | 문서 또는 노트를 찾을 수 없다는 안내 | `ErrorState`와 다시 시도 |
| 등록·수정 폼 | 저장 중 버튼 비활성화 | 상세로 이동하고 알림 표시 | 필드 오류 또는 저장 실패 안내 |
| 삭제 | 삭제 중 버튼 비활성화 | 목록 이동과 삭제 알림 | 확인 영역에 오류 표시 |

## Firebase 선택과 연동 경험

이 프로젝트는 단일 노트 데이터와 브라우저별 접근이 필요했습니다. Firebase의 익명 인증으로 별도 가입 폼 없이 사용자 식별자를 얻고, Firestore의 `onSnapshot`으로 변경 사항을 화면에 반영할 수 있어 선택했습니다. React에서는 인증과 구독을 훅에 모으고 UI는 상태만 받아 표시하도록 구성했습니다.

Supabase도 CRUD에 사용할 수 있지만, 이 과제에서는 관계형 테이블 설계보다 익명 세션과 실시간 문서 구독을 연결하는 흐름을 우선했습니다. 익명 계정은 브라우저 저장소를 지우면 기존 기록에 접근할 수 없다는 제약이 있습니다.

연동하면서 확인한 문제와 해결 방법은 다음과 같습니다.

- 프로젝트 생성 단계에서 Google Cloud와 Firebase 약관 동의가 각각 필요했습니다. 동의 후 기존 Cloud 프로젝트에 Firebase가 연결된 것을 확인했습니다.
- Firestore API가 비활성화되어 데이터베이스 생성 요청이 실패했습니다. Firebase 배포 과정에서 필요한 API를 활성화하고 기본 데이터베이스와 규칙을 준비했습니다.
- 오프라인에서 Firestore 쓰기가 대기하는 현상을 확인했습니다. 연결이 끊긴 상태에서는 쓰기 요청 전에 안내하고 입력 내용을 유지하도록 수정했습니다.
- 정적 호스팅에서 상세 주소를 직접 열 수 있도록 BrowserRouter와 Hosting의 SPA 재작성을 설정했습니다.
- `firestore.rules`는 `users/{uid}/notes` 접근을 해당 UID로 제한하고 필드 종류와 길이를 검사합니다. 익명 계정 간 접근 거부는 에뮬레이터에서 검증했습니다.

## Firebase 설정과 배포

1. Firebase 프로젝트에 웹 앱과 Cloud Firestore 데이터베이스를 생성합니다.
2. `.env.example`의 네 항목에 웹 앱 설정을 입력합니다. `.env`는 Git에서 제외됩니다.
3. Firebase CLI에 로그인하고 익명 인증과 보안 규칙을 배포합니다. CLI 15.26 이상을 사용합니다.

~~~sh
npx firebase-tools login
npx firebase-tools deploy --only auth,firestore:rules --project YOUR_PROJECT_ID
~~~

4. 빌드 후 Hosting에 배포합니다. `YOUR_PROJECT_ID`를 실제 프로젝트 ID로 바꿉니다.

~~~sh
pnpm build
npx firebase-tools deploy --only hosting --project YOUR_PROJECT_ID
~~~

Firebase 웹 설정은 빌드 시 클라이언트에 포함됩니다. 이 프로젝트는 로컬 `.env`로 빌드한 결과를 Hosting에 배포합니다. 서비스 계정 키나 개인 인증 정보는 저장소와 클라이언트에 넣지 않습니다. Firestore 접근은 보안 규칙으로 제한합니다.

## 자동 테스트

`pnpm test`는 입력 검증, 검색, 날짜, 오프라인 쓰기 방지와 라우트 렌더링을 확인합니다. GitHub Actions는 빌드와 Firebase Emulator Suite 통합 테스트도 실행합니다.

에뮬레이터 통합 테스트에는 Java 25와 Firebase CLI 16이 필요합니다. 실제 프로젝트 데이터에는 접근하지 않습니다.

~~~sh
pnpm dlx firebase-tools@16.0.0 emulators:exec --only auth,firestore --project demo-codyssey "node --test integration/firestore.test.js"
~~~

통합 테스트는 등록·조회·수정·삭제와 다른 사용자 접근 및 잘못된 데이터 거부를 확인합니다. 개발 화면을 에뮬레이터에 연결하려면 `.env.emulator.local`에 아래 값을 넣고 에뮬레이터 실행 후 `pnpm dev --mode emulator`를 실행합니다.

~~~dotenv
VITE_FIREBASE_API_KEY=demo-key
VITE_FIREBASE_AUTH_DOMAIN=demo-codyssey.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=demo-codyssey
VITE_FIREBASE_APP_ID=demo-app
VITE_USE_FIREBASE_EMULATORS=true
~~~
