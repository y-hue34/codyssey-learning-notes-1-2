import { ActionLink, PageHeading } from '../components/UI';

export default function About() {
  return <><PageHeading eyebrow="ABOUT" title="배움노트 소개" description="학습 기록을 정리하는 작은 공간입니다." />
    <section className="detail-panel"><h2>어떻게 사용하나요?</h2>
      <p>새 노트에서 제목, 분류, 내용을 입력해 저장하세요. 목록에서 검색하거나 분류를 선택할 수 있습니다. 상세 화면에서 수정과 삭제도 가능합니다.</p>
      <p>기록은 Firebase 익명 계정에 연결됩니다. 같은 브라우저에서 다시 방문하면 이어서 볼 수 있습니다. 브라우저 데이터를 지우면 기존 익명 계정에 접근할 수 없습니다.</p>
      <ActionLink to="/notes">노트 목록으로</ActionLink></section></>;
}
