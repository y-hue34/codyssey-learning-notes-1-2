import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const base = 'https://codyssey-notes-mxspg8fk-0wxx.web.app';
const docs = fileURLToPath(new URL('../docs/', import.meta.url));
const screenshots = join(docs, 'screenshots');
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_EXECUTABLE_PATH ? { executablePath: process.env.CHROME_EXECUTABLE_PATH } : {}),
});
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ko-KR' });
const page = await context.newPage();
page.setDefaultTimeout(30000);
let noteUrl;
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const capture = name => page.screenshot({ path: join(screenshots, name + '.png'), animations: 'disabled', fullPage: true });

try {
  await mkdir(screenshots, { recursive: true });
  const response = await page.goto(base + '/notes/new');
  assert.equal(response.status(), 200);
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByText('제목을 입력해 주세요.').waitFor();
  await page.getByText('내용을 입력해 주세요.').waitFor();
  await capture('00-validation');
  await page.getByLabel('제목').fill('React 상태 관리 학습 기록');
  await page.getByLabel('분류').selectOption('React');
  await page.getByLabel('내용').fill('useState로 입력 상태를 관리하고 useEffect로 Firestore 구독을 해제하는 방법을 정리했습니다.');
  await capture('01-create-form');
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByRole('heading', { name: 'React 상태 관리 학습 기록' }).waitFor();
  noteUrl = page.url();
  assert.match(new URL(noteUrl).pathname, /^\/notes\/[^/]+$/);
  await page.getByRole('status').getByText('새 노트를 저장했습니다.').waitFor();
  await capture('02-created-detail');
  await page.reload();
  await page.getByRole('heading', { name: 'React 상태 관리 학습 기록' }).waitFor();
  await page.getByRole('link', { name: '노트 목록' }).click();
  await page.getByRole('heading', { name: 'React 상태 관리 학습 기록' }).waitFor();
  await capture('03-list');
  await page.getByRole('heading', { name: 'React 상태 관리 학습 기록' }).click();
  await page.getByRole('link', { name: '수정' }).click();
  await page.getByLabel('제목').fill('React 상태 관리 복습 기록');
  await page.getByLabel('내용').fill('검색과 분류를 변경하면 목록이 다시 렌더링되는 점도 확인했습니다.');
  await capture('04-edit-form');
  await page.getByRole('button', { name: '저장하기' }).click();
  await page.getByRole('heading', { name: 'React 상태 관리 복습 기록' }).waitFor();
  await page.getByRole('status').getByText('노트를 수정했습니다.').waitFor();
  await capture('05-updated-detail');
  await page.getByRole('button', { name: '삭제', exact: true }).click();
  await page.getByText('이 노트를 삭제할까요?', { exact: false }).waitFor();
  await capture('06-delete-confirmation');
  await page.getByRole('button', { name: '삭제 확인' }).click();
  await page.getByText('표시할 노트가 없습니다.').waitFor();
  await page.getByRole('status').getByText('노트를 삭제했습니다.').waitFor();
  noteUrl = undefined;
  await capture('07-deleted-list');
  assert.deepEqual(errors, []);
  const time = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'medium' }).format(new Date());
  const steps = [
    ['필수값 검증', '00-validation'],
    ['등록 폼', '01-create-form'], ['등록 성공과 상세 조회', '02-created-detail'],
    ['새로고침 후 목록 조회', '03-list'], ['수정 폼', '04-edit-form'],
    ['수정 성공과 상세 조회', '05-updated-detail'], ['삭제 확인', '06-delete-confirmation'],
    ['삭제 성공과 빈 목록', '07-deleted-list'],
  ];
  const report = [
    '# 배포 사이트 CRUD 실행 증거', '', `확인 시각 ${time} (한국 시간)`, '',
    `[배포 사이트](${base})에서 별도 브라우저 세션으로 실행했습니다. 테스트용 노트를 등록하고 새로고침 후 조회한 뒤 수정하고 삭제했습니다. 캡처에는 테스트용 문구만 사용했습니다.`, '',
    'Playwright가 각 화면과 성공 알림을 확인한 뒤 캡처했습니다. 실행 중 페이지 오류는 없었습니다.', '',
    ...steps.flatMap(([label, name]) => [`## ${label}`, '', `![${label}](screenshots/${name}.png)`, '']),
  ].join('\n');
  await writeFile(join(docs, 'live-verification.md'), report, 'utf8');
  console.log('Live CRUD evidence captured and test note deleted.');
} finally {
  if (noteUrl) {
    try {
      await page.goto(noteUrl);
      await page.getByRole('button', { name: '삭제', exact: true }).click();
      await page.getByRole('button', { name: '삭제 확인' }).click();
      await page.getByText('표시할 노트가 없습니다.').waitFor();
    } catch { console.error('Test note cleanup could not be confirmed.'); }
  }
  await browser.close();
}
