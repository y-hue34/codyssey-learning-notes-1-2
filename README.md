# 배움노트 · Learning Notes

React로 만드는 개인 학습 기록 SPA입니다. Firebase Authentication 익명 로그인과 Cloud Firestore를 사용해 브라우저별 기록을 저장합니다.

배포 사이트는 [배움노트](https://codyssey-notes-mxspg8fk-0wxx.web.app)에서 이용할 수 있습니다. 저장소는 [GitHub](https://github.com/y-hue34/codyssey-learning-notes-1-2)에서 확인할 수 있습니다.

## 실행 방법

Node.js 24와 pnpm 11.25.0을 준비합니다.

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
cp .env.example .env
pnpm dev
~~~

Windows PowerShell에서는 복사 명령으로 'Copy-Item .env.example .env'를 사용합니다. .env에 Firebase 웹 앱 설정을 입력한 후 개발 서버를 실행하세요. 표시된 로컬 주소를 엽니다.

~~~sh
pnpm test
pnpm build
pnpm preview
~~~

## Firebase 설정

1. Firebase 프로젝트에 웹 앱을 등록합니다.
2. Cloud Firestore 데이터베이스를 생성합니다. 배포할 규칙은 firestore.rules에 있습니다.
3. Firebase CLI에 로그인하고 프로젝트를 지정한 뒤 익명 인증 설정과 규칙을 배포합니다. Firebase CLI 15.26 이상이 필요합니다.

~~~sh
npx firebase-tools login
npx firebase-tools deploy --only auth,firestore:rules --project YOUR_PROJECT_ID
~~~

4. 웹 앱 설정의 apiKey, authDomain, projectId, appId를 각각 .env.example에 적힌 이름에 맞춰 입력합니다. .env는 Git에 포함하지 않습니다.
5. Firebase Hosting으로 배포하려면 .env 설정 후 빌드하고 아래 명령을 실행합니다. YOUR_PROJECT_ID를 실제 프로젝트 ID로 바꿉니다.

~~~sh
pnpm build
npx firebase-tools deploy --only hosting,auth,firestore:rules --project YOUR_PROJECT_ID
~~~

Firebase Hosting의 배포 주소는 CLI 출력에 표시됩니다. 배포 전에 Firebase 콘솔에서 익명 인증과 Firestore 데이터베이스가 준비되어 있는지 확인합니다. 무료 Spark 요금제의 사용 한도를 확인하고 결제 계정은 연결하지 않습니다.

Firebase 웹 설정 값은 클라이언트 빌드에 포함됩니다. 데이터 접근은 firestore.rules의 사용자별 권한으로 제한합니다. 서비스 계정 키는 클라이언트에 넣지 않습니다. 익명 계정은 브라우저 저장소를 지우면 복구할 수 없습니다.

## 기술 스택

React 18, React Router 6, Vite, JavaScript, CSS, Firebase Authentication, Cloud Firestore, Node.js 내장 테스트 러너를 사용합니다.

## 화면과 경로

- / 홈과 최근 노트
- /notes 목록, 검색 및 분류 필터
- /notes/new 등록 폼
- /notes/:id 상세와 삭제
- /notes/:id/edit 수정 폼
- /about 서비스 소개
- 그 외 주소는 페이지 없음 화면

BrowserRouter를 사용합니다. Firebase Hosting의 SPA 재작성 설정으로 /notes 같은 주소를 직접 열거나 새로고침할 수 있습니다.

## 구조와 데이터 흐름

- src/pages는 라우트별 화면입니다.
- src/components는 공통 레이아웃, 버튼, 필드, 상태 화면, 카드, 목록, 검색, 필터, 폼과 알림 컨텍스트를 제공합니다.
- src/hooks/useNotes.js는 인증 후 Firestore 실시간 구독과 CRUD를 담당합니다. 화면이 사라지면 구독을 해제합니다.
- src/lib는 Firebase 초기화와 입력 검증, 검색 유틸을 제공합니다.
- 목록 검색과 분류 선택은 React 상태를 바꾸고 useMemo로 필터 결과를 계산합니다. 폼 입력은 controlled state로 관리하며 검증 오류와 제출 상태가 화면에 표시됩니다. 저장과 삭제 후 알림 및 라우트 이동이 실행됩니다.
- props는 부모에서 자식으로 표시값과 이벤트 함수를 전달합니다. 각 화면은 필요한 입력 상태를 소유하고 공통 데이터는 NotesProvider에서 공유합니다. useEffect는 구독과 해제를 담당하며 조회 ID 또는 재시도 값이 바뀌면 상세 구독을 다시 시작합니다.

## 확인 항목

빈 목록, 검색 결과 없음, 필수값 검증, 저장 중 표시, 상세 조회, 수정, 삭제, 잘못된 주소, 네트워크 오류와 재시도를 확인합니다. 자동 테스트는 검증, 정규화, 검색과 날짜 처리를 확인합니다.

Firebase Emulator Suite 통합 테스트는 Java 25와 Firebase CLI 16을 사용합니다. 실제 프로젝트 데이터에 접근하지 않습니다.

~~~sh
pnpm dlx firebase-tools@16.0.0 emulators:exec --only auth,firestore --project demo-codyssey "node --test integration/firestore.test.js"
~~~

통합 테스트는 등록, 조회, 수정, 삭제와 다른 사용자 접근 및 잘못된 데이터 거부를 확인합니다.
개발 화면을 에뮬레이터에 연결하려면 `.env.emulator.local`에 아래 값을 넣고 에뮬레이터를 실행한 후 `pnpm dev --mode emulator`를 실행합니다.

~~~dotenv
VITE_FIREBASE_API_KEY=demo-key
VITE_FIREBASE_AUTH_DOMAIN=demo-codyssey.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=demo-codyssey
VITE_FIREBASE_APP_ID=demo-app
VITE_USE_FIREBASE_EMULATORS=true
~~~
