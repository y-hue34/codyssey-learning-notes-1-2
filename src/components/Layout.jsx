import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function Layout() {
  const { pathname } = useLocation();
  const online = useOnlineStatus();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return <>
    <a className="skip" href="#main-content" onClick={event => {
      event.preventDefault();
      document.getElementById('main-content')?.focus();
    }}>본문으로 이동</a>
    <header className="site-header"><div className="header-inner">
      <NavLink to="/" className="brand" end><span className="brand-mark" aria-hidden="true">B</span><span>배움노트<small>LEARNING NOTES</small></span></NavLink>
      <nav aria-label="주요 메뉴">
        <NavLink to="/" end>홈</NavLink><NavLink to="/notes" end>노트 목록</NavLink>
        <NavLink to="/about">소개</NavLink><NavLink to="/notes/new" className="nav-new">+ 새 노트</NavLink>
      </nav>
    </div></header>
    {!online && <div className="offline-banner" role="status">인터넷 연결이 끊겼습니다. 연결을 확인해 주세요.</div>}
    <main id="main-content" tabIndex={-1} className="main-wrap"><div key={pathname} className="route-enter"><Outlet /></div></main>
    <footer className="site-footer">배움노트 · Learning Notes</footer>
  </>;
}
