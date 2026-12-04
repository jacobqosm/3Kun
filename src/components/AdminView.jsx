import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Lock,
  LogOut,
  Save,
  Settings,
  Shield,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  apiFetch,
  formatSom,
  getAdminToken,
  setAdminToken,
} from '../api';

export default function AdminView({ onGlobalRefresh }) {
  const [token, setToken] = useState(getAdminToken);
  const [password, setPassword] = useState('');
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('creators');
  const [creatorFilter, setCreatorFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Settings form state
  const [settingsForm, setSettingsForm] = useState({
    contest_title: '',
    current_day: 1,
    card_number: '',
    card_holder: '',
    telegram_admin: '',
    contest_active: true,
  });

  const loadDashboard = async (activeToken = token) => {
    if (!activeToken) return;
    setLoading(true);
    try {
      const res = await apiFetch('/api/admin/dashboard', { token: activeToken });
      setData(res);
      setSettingsForm({
        contest_title: res.settings.contest_title,
        current_day: res.settings.current_day,
        card_number: res.settings.card_number,
        card_holder: res.settings.card_holder,
        telegram_admin: res.settings.telegram_admin,
        contest_active: res.settings.contest_active,
      });
    } catch {
      setAdminToken('');
      setToken('');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadDashboard(token);
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/admin/login', {
        method: 'POST',
        body: { password },
      });
      setAdminToken(res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setAdminToken('');
    setToken('');
    setData(null);
  };

  const handleCreatorStatus = async (id, status) => {
    setError('');
    setNotice('');
    let admin_note = '';
    if (status === 'rejected') {
      admin_note = window.prompt('Rad etish sababini yozing (ixtiyoriy):') || 'To‘lov cheki tasdiqlanmadi';
    }
    try {
      await apiFetch(`/api/admin/creators/${id}`, {
        method: 'PATCH',
        token,
        body: { status, admin_note },
      });
      setNotice(status === 'approved' ? 'Ijodkor profili tasdiqlandi!' : 'Ijodkor holati yangilandi.');
      await loadDashboard(token);
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteCreator = async (id) => {
    if (!window.confirm('Ijodkor va uning barcha ishlarini o‘chirmoqchimisiz?')) return;
    try {
      await apiFetch(`/api/admin/creators/${id}`, { method: 'DELETE', token });
      await loadDashboard(token);
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleWorkStatus = async (id, status) => {
    setError('');
    setNotice('');
    let rejection_reason = '';
    if (status === 'rejected') {
      rejection_reason = window.prompt('Rad etish sababi:') || 'Tanlov qoidalariga mos emas';
    }
    try {
      await apiFetch(`/api/admin/works/${id}`, {
        method: 'PATCH',
        token,
        body: { status, rejection_reason },
      });
      setNotice(status === 'approved' ? 'Ijodiy ish galereyaga chiqarildi!' : 'Ijodiy ish rad etildi.');
      await loadDashboard(token);
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeclareWinner = async (id) => {
    if (!window.confirm("Ushbu ijodiy ishni 200 000 so'mlik 1-o'rin G'OLIBI deb e'lon qilasizmi?")) return;
    setError('');
    setNotice('');
    try {
      await apiFetch(`/api/admin/works/${id}/winner`, { method: 'POST', token });
      setNotice("G'olib e'lon qilindi va tanlov 3-kunga o'tkazildi!");
      await loadDashboard(token);
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteWork = async (id) => {
    if (!window.confirm('Bu rasmni butunlay o‘chirmoqchimisiz?')) return;
    try {
      await apiFetch(`/api/admin/works/${id}`, { method: 'DELETE', token });
      await loadDashboard(token);
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PATCH',
        token,
        body: settingsForm,
      });
      setNotice('Tanlov sozlamalari saqlandi!');
      await loadDashboard(token);
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!token || !data) {
    return (
      <div style={{ maxWidth: 420, margin: '20px auto' }}>
        <div className="ice-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <Lock size={22} color="#38bdf8" />
            <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Admin Dashboard</h2>
          </div>
          <p style={{ margin: '0 0 16px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            To‘lov cheklarini tasdiqlash, ijodiy ishlarni tekshirish va g‘olibni aniqlash uchun admin
            parolini kiriting.
          </p>
          {error && (
            <div
              className="ice-card-soft"
              style={{ padding: 10, borderColor: 'rgba(251, 113, 133, 0.5)', color: '#fecdd3', marginBottom: 14 }}
            >
              {error}
            </div>
          )}
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              className="input"
              type="password"
              required
              placeholder="Admin paroli"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Tekshirilmoqda...' : 'Admin panelga kirish'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const { stats, creators, works } = data;
  const pendingWorksCount = works.filter((w) => w.status === 'pending').length;
  const filteredCreators =
    creatorFilter === 'all' ? creators : creators.filter((c) => c.status === creatorFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Admin Header */}
      <div
        className="ice-card"
        style={{
          padding: '20px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={24} color="#38bdf8" />
          <div>
            <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Admin Boshqaruv Paneli</h2>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Hozirgi bosqich: <strong style={{ color: '#7dd3fc' }}>{data.settings.current_day}-kun</strong>
            </div>
          </div>
        </div>
        <button className="btn btn-ghost" onClick={handleLogout}>
          <LogOut size={16} /> Chiqish
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        <div className="ice-card-soft" style={{ padding: 16 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Tasdiqlangan qatnashchilar</div>
          <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#34d399' }}>
            {stats.approvedCreators} / {stats.maxParticipants}
          </div>
        </div>
        <div className="ice-card-soft" style={{ padding: 16 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Yig‘ilgan summa</div>
          <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#7dd3fc' }}>
            {formatSom(stats.collectedAmount)}
          </div>
        </div>
        <div className="ice-card-soft" style={{ padding: 16 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Kutilayotgan cheklar</div>
          <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fbbf24' }}>
            {stats.pendingCreators}
          </div>
        </div>
        <div className="ice-card-soft" style={{ padding: 16 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Kutilayotgan rasmlar</div>
          <div className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fbbf24' }}>
            {pendingWorksCount}
          </div>
        </div>
      </div>

      {error && (
        <div className="ice-card-soft" style={{ padding: 12, borderColor: 'rgba(251, 113, 133, 0.5)', color: '#fecdd3' }}>
          {error}
        </div>
      )}
      {notice && (
        <div className="ice-card-soft" style={{ padding: 12, borderColor: 'rgba(52, 211, 153, 0.5)', color: '#a7f3d0' }}>
          {notice}
        </div>
      )}

      {/* Admin Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button
          className={`btn ${tab === 'creators' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('creators')}
        >
          <Users size={16} /> Ijodkorlar & Cheklar ({creators.length})
        </button>
        <button
          className={`btn ${tab === 'works' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('works')}
        >
          <Trophy size={16} /> Ijodiy Ishlar & G‘olib ({works.length})
        </button>
        <button
          className={`btn ${tab === 'settings' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('settings')}
        >
          <Settings size={16} /> 3-Kunlik & Karta Sozlamalari
        </button>
      </div>

      {/* Tab 1: Creators */}
      {tab === 'creators' && (
        <div className="ice-card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {[
              { id: 'all', label: 'Barchasi' },
              { id: 'pending', label: 'Kutilmoqda' },
              { id: 'approved', label: 'Tasdiqlangan' },
              { id: 'rejected', label: 'Rad etilgan' },
            ].map((f) => (
              <button
                key={f.id}
                className={`btn ${creatorFilter === f.id ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '7px 12px', fontSize: '0.84rem' }}
                onClick={() => setCreatorFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredCreators.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Ro‘yxat bo‘sh.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredCreators.map((c) => (
                <div
                  key={c.id}
                  className="ice-card-soft"
                  style={{
                    padding: 14,
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{c.full_name}</strong>
                      <span style={{ color: '#7dd3fc', fontSize: '0.88rem' }}>@{c.username}</span>
                      {c.status === 'pending' && (
                        <span className="badge badge-pending">
                          <Clock size={12} /> Kutilmoqda
                        </span>
                      )}
                      {c.status === 'approved' && (
                        <span className="badge badge-approved">
                          <Check size={12} /> Tasdiqlandi
                        </span>
                      )}
                      {c.status === 'rejected' && (
                        <span className="badge badge-rejected">
                          <X size={12} /> Rad etildi
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      Telegram:{' '}
                      <a
                        href={`https://t.me/${c.telegram.replace(/^@/, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: '#bae6fd', textDecoration: 'underline' }}
                      >
                        {c.telegram}
                      </a>{' '}
                      • {c.category} • Ishlar soni: {c.works_count}
                      {c.phone ? ` • Tel: ${c.phone}` : ''}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {c.status !== 'approved' && (
                      <button
                        className="btn btn-success"
                        style={{ padding: '7px 12px', fontSize: '0.84rem' }}
                        onClick={() => handleCreatorStatus(c.id, 'approved')}
                      >
                        <Check size={15} /> Tasdiqlash
                      </button>
                    )}
                    {c.status !== 'rejected' && (
                      <button
                        className="btn btn-danger"
                        style={{ padding: '7px 12px', fontSize: '0.84rem' }}
                        onClick={() => handleCreatorStatus(c.id, 'rejected')}
                      >
                        <X size={15} /> Rad etish
                      </button>
                    )}
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '7px 10px' }}
                      title="O'chirish"
                      onClick={() => handleDeleteCreator(c.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Works Moderation */}
      {tab === 'works' && (
        <div className="grid-gallery">
          {works.length === 0 ? (
            <div className="ice-card" style={{ padding: 24, color: 'var(--text-muted)' }}>
              Hozircha yuklangan ijodiy ishlar yo‘q.
            </div>
          ) : (
            works.map((w) => (
              <div
                key={w.id}
                className="ice-card"
                style={{
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  borderColor: w.is_winner ? 'rgba(251, 191, 36, 0.7)' : undefined,
                }}
              >
                <img
                  src={w.image_path}
                  alt={w.title}
                  style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }}
                />
                <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {w.status === 'pending' && <span className="badge badge-pending">Kutilmoqda</span>}
                    {w.status === 'approved' && <span className="badge badge-approved">Tasdiqlandi</span>}
                    {w.status === 'rejected' && <span className="badge badge-rejected">Rad etildi</span>}
                    {w.is_winner ? (
                      <span className="badge badge-winner">
                        <Trophy size={12} /> G‘OLIB
                      </span>
                    ) : null}
                  </div>

                  <h4 style={{ margin: 0 }}>{w.title}</h4>
                  <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>
                    Muallif: {w.creator_name} (@{w.creator_username}) • Profil:{' '}
                    <strong>{w.creator_status}</strong>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto', paddingTop: 8 }}>
                    {w.status !== 'approved' && (
                      <button
                        className="btn btn-success"
                        style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                        onClick={() => handleWorkStatus(w.id, 'approved')}
                      >
                        <Check size={14} /> Tasdiqlash
                      </button>
                    )}
                    {w.status !== 'rejected' && (
                      <button
                        className="btn btn-danger"
                        style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                        onClick={() => handleWorkStatus(w.id, 'rejected')}
                      >
                        <X size={14} /> Rad etish
                      </button>
                    )}
                    {!w.is_winner && w.creator_status === 'approved' && (
                      <button
                        className="btn btn-gold"
                        style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                        onClick={() => handleDeclareWinner(w.id)}
                      >
                        <Trophy size={14} /> G‘olib
                      </button>
                    )}
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '6px 9px' }}
                      onClick={() => handleDeleteWork(w.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Settings */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="ice-card"
          style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 640 }}
        >
          <h3 style={{ margin: 0 }}>Tanlov Bosqichi va To‘lov Sozlamalari</h3>

          <div>
            <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
              Tanlov sarlavhasi
            </label>
            <input
              className="input"
              value={settingsForm.contest_title}
              onChange={(e) => setSettingsForm({ ...settingsForm, contest_title: e.target.value })}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
              Hozirgi kun (3-kunlik sikl)
            </label>
            <select
              className="select"
              value={settingsForm.current_day}
              onChange={(e) => setSettingsForm({ ...settingsForm, current_day: Number(e.target.value) })}
            >
              <option value={1}>1-kun: Ro‘yxatdan o‘tish va ijod yuklash</option>
              <option value={2}>2-kun: Ijodlarni ko‘rib chiqish (yuklash yopiladi)</option>
              <option value={3}>3-kun: G‘olibni e‘lon qilish</option>
            </select>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                To‘lov karta raqami
              </label>
              <input
                className="input"
                value={settingsForm.card_number}
                onChange={(e) => setSettingsForm({ ...settingsForm, card_number: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                Karta egasi
              </label>
              <input
                className="input"
                value={settingsForm.card_holder}
                onChange={(e) => setSettingsForm({ ...settingsForm, card_holder: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
              Chek qabul qiluvchi Telegram (@username)
            </label>
            <input
              className="input"
              value={settingsForm.telegram_admin}
              onChange={(e) => setSettingsForm({ ...settingsForm, telegram_admin: e.target.value })}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={settingsForm.contest_active}
              onChange={(e) => setSettingsForm({ ...settingsForm, contest_active: e.target.checked })}
            />
            <span>Tanlovga ro‘yxatdan o‘tish faol (ochiq)</span>
          </label>

          <button className="btn btn-primary" type="submit" style={{ alignSelf: 'flex-start' }}>
            <Save size={16} /> Sozlamalarni saqlash
          </button>
        </form>
      )}
    </div>
  );
}
