import { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from './store/app';
import { TabBar } from './components/ui';
import Home from './screens/Home';
import Plan from './screens/Plan';
import Library, { PoseDetail } from './screens/Library';
import Progress from './screens/Progress';
import Settings from './screens/Settings';
import SessionDetail from './screens/SessionDetail';
import Player from './screens/Player';
import Onboarding from './screens/Onboarding';

function Shell() {
  const loc = useLocation();
  const hideTabs = loc.pathname.startsWith('/practica') || loc.pathname.startsWith('/sesion');
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/posturas" element={<Library />} />
        <Route path="/postura/:id" element={<PoseDetail />} />
        <Route path="/progreso" element={<Progress />} />
        <Route path="/ajustes" element={<Settings />} />
        <Route path="/sesion/:id" element={<SessionDetail />} />
        <Route path="/practica/:id" element={<Player />} />
        <Route path="*" element={<Home />} />
      </Routes>
      {!hideTabs && <TabBar />}
    </div>
  );
}

export default function App() {
  const onboarded = useApp((s) => s.onboarded);
  if (!onboarded) return <div className="app"><Onboarding /></div>;
  return <HashRouter><Shell /></HashRouter>;
}
