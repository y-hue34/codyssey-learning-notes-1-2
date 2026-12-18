import { ActionLink, EmptyState } from '../components/UI';

export default function NotFound() {
  return <EmptyState title="페이지를 찾을 수 없습니다." description="주소를 확인하거나 홈으로 이동해 주세요.">
    <ActionLink to="/">홈으로</ActionLink></EmptyState>;
}
