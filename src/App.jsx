import { useCallback, useEffect, useState } from 'react';
import { Home, Shield, Snowflake, UserPlus } from 'lucide-react';
import { apiFetch } from './api';
import AdminView from './components/AdminView';
import CreatorView from './components/CreatorView';
import HomeView from './components/HomeView';
import Snowfall from './components/Snowfall';

export default function App() {
  const [view, setView] = useState('home');
  const [contest, setContest] = useState(null);
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPublicData = useCallback(async () => {
    try {
      const [contestRes, worksRes] = await Promise.all([
        apiFetch('/api/contest'),
        apiFetch('/api/works'),
      ]);
      setContest(contestRes);
      setWorks(worksRes.works || []);
    } catch {
      // ignore initial error if server is starting
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  return (
    <>
      <Snowfall />
      <div className="app-shell">
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 20,
            backdropFilter: 'blur(16px)',
            background: 'rgba(5, 16, 32, 0.78)',
            borderBottom: '1px solid rgba(148, 213, 255, 0.16)',
          }}
        >
          <div
            className="container"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              paddingTop: 14,
              paddingBottom: 14,
            }}
          >
            <button
              onClick={() => setView('home')}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 0,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #38bdf8, #0284c7)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#031527',
                }}
              >
                <Snowflake size={20} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div className="font-display" style={{ fontWeight: 800, fontSize: '1.15rem' }}>
                  3KUN
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Qishki Ijodkorlar Tanlovi
                </div>
              </div>
            </button>

            <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                className={`btn ${view === 'home' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '9px 14px', fontSize: '0.88rem' }}
                onClick={() => setView('home')}
              >
                <Home size={16} /> Bosh sahifa
              </button>
              <button
                className={`btn ${view === 'creator' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '9px 14px', fontSize: '0.88rem' }}
                onClick={() => setView('creator')}
              >
                <UserPlus size={16} /> Qatnashish / Profil
              </button>
              <button
                className={`btn ${view === 'admin' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '9px 14px', fontSize: '0.88rem' }}
                onClick={() => setView('admin')}
              >
                <Shield size={16} /> Admin Panel
              </button>
            </nav>
          </div>
        </header>

        <main className="container" style={{ flex: 1, paddingTop: 28, paddingBottom: 48 }}>
          {loading && !contest ? (
            <div className="ice-card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
              Yuklanmoqda...
            </div>
          ) : view === 'home' ? (
            <HomeView
              contest={contest}
              works={works}
              onRefresh={loadPublicData}
              onGoParticipate={() => setView('creator')}
            />
          ) : view === 'creator' ? (
            <CreatorView contest={contest} onGlobalRefresh={loadPublicData} />
          ) : (
            <AdminView onGlobalRefresh={loadPublicData} />
          )}
        </main>

        <footer
          style={{
            borderTop: '1px solid rgba(148, 213, 255, 0.14)',
            padding: '18px 0',
            textAlign: 'center',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <div className="container">
            ❄️ 3KUN — Barcha ijodkorlar uchun 3 kunlik qishki tanlov • Yutuq: 200 000 so‘m
          </div>
        </footer>
      </div>
    </>
  );
}
