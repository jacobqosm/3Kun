import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  ImagePlus,
  LogOut,
  Send,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  CATEGORIES,
  apiFetch,
  formatSom,
  getCreatorToken,
  setCreatorToken,
} from '../api';

export default function CreatorView({ contest, onGlobalRefresh }) {
  const [token, setToken] = useState(getCreatorToken);
  const [authTab, setAuthTab] = useState('register');
  const [profile, setProfile] = useState(null);
  const [myWorks, setMyWorks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(false);

  // Auth form
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [telegram, setTelegram] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [password, setPassword] = useState('');
  const [agreedRules, setAgreedRules] = useState(false);

  // Work upload form
  const [workTitle, setWorkTitle] = useState('');
  const [workDesc, setWorkDesc] = useState('');
  const [workCategory, setWorkCategory] = useState(CATEGORIES[0]);
  const [workFile, setWorkFile] = useState(null);
  const [workPreview, setWorkPreview] = useState('');
  const [workAgreed, setWorkAgreed] = useState(false);

  const settings = contest?.settings || {};
  const stats = contest?.stats || {};
  const tgHandle = (settings.telegram_admin || '@admin_3kun').replace(/^@/, '');

  const loadMe = async (activeToken = token) => {
    if (!activeToken) return;
    setLoading(true);
    try {
      const data = await apiFetch('/api/me', { token: activeToken });
      setProfile(data.creator);
      setMyWorks(data.works || []);
      setWorkCategory(data.creator?.category || CATEGORIES[0]);
    } catch {
      setCreatorToken('');
      setToken('');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadMe(token);
    }
  }, [token]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: {
          full_name: fullName,
          username,
          telegram,
          phone,
          category,
          password,
          agreed_rules: agreedRules,
        },
      });
      setCreatorToken(data.token);
      setToken(data.token);
      setSuccess("Ro'yxatdan o'tdingiz! Endi 10 000 so'm chekini Telegramdan yuboring va ishingizni yuklang.");
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { username, password },
      });
      setCreatorToken(data.token);
      setToken(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setCreatorToken('');
    setToken('');
    setProfile(null);
    setMyWorks([]);
    setError('');
    setSuccess('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setWorkFile(file);
    setWorkPreview(URL.createObjectURL(file));
  };

  const handleUploadWork = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!workFile) {
      setError('Iltimos, rasm faylini tanlang');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('image', workFile);
      fd.append('title', workTitle);
      fd.append('description', workDesc);
      fd.append('category', workCategory);
      fd.append('agreed_rules', String(workAgreed));

      await apiFetch('/api/me/works', {
        method: 'POST',
        token,
        body: fd,
        isFormData: true,
      });

      setWorkTitle('');
      setWorkDesc('');
      setWorkFile(null);
      setWorkPreview('');
      setWorkAgreed(false);
      setSuccess("Ijodiy ishingiz yuklandi! Admin tekshiruvidan so'ng galereyada ko'rinadi.");
      await loadMe(token);
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWork = async (id) => {
    if (!window.confirm("Haqiqatan ham bu ishni o'chirmoqchimisiz?")) return;
    try {
      await apiFetch(`/api/me/works/${id}`, { method: 'DELETE', token });
      await loadMe(token);
      onGlobalRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCopyCard = async () => {
    try {
      await navigator.clipboard.writeText(settings.card_number || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  if (!token || !profile) {
    return (
      <div style={{ maxWidth: 540, margin: '0 auto' }}>
        <div className="ice-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <button
              className={`btn ${authTab === 'register' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ flex: 1 }}
              onClick={() => {
                setAuthTab('register');
                setError('');
              }}
            >
              Ro‘yxatdan o‘tish
            </button>
            <button
              className={`btn ${authTab === 'login' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ flex: 1 }}
              onClick={() => {
                setAuthTab('login');
                setError('');
              }}
            >
              Kirish
            </button>
          </div>

          {error && (
            <div
              className="ice-card-soft"
              style={{
                padding: '12px 14px',
                borderColor: 'rgba(251, 113, 133, 0.5)',
                color: '#fecdd3',
                marginBottom: 16,
                display: 'flex',
                gap: 8,
                alignItems: 'center',
                fontSize: '0.9rem',
              }}
            >
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {authTab === 'register' ? (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {stats.isPoolFull && (
                <div
                  className="ice-card-soft"
                  style={{ padding: 12, color: '#fde68a', borderColor: 'rgba(251, 191, 36, 0.45)' }}
                >
                  Diqqat: 500 000 so‘m limit (50 ta ishtirokchi) to‘lgan.
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                  Ism-familiyangiz *
                </label>
                <input
                  className="input"
                  required
                  placeholder="Masalan: Ali Valiyev"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                    Username (lotincha) *
                  </label>
                  <input
                    className="input"
                    required
                    placeholder="ali_art"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                    Telegram username *
                  </label>
                  <input
                    className="input"
                    required
                    placeholder="@ali_art"
                    value={telegram}
                    onChange={(e) => setTelegram(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                    Yo‘nalish
                  </label>
                  <select
                    className="select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                    Telefon (ixtiyoriy)
                  </label>
                  <input
                    className="input"
                    placeholder="+998 90 123 45 67"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                  Parol *
                </label>
                <input
                  className="input"
                  type="password"
                  required
                  placeholder="Kamida 4 ta belgi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <label
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  fontSize: '0.85rem',
                  color: '#dbeafe',
                  cursor: 'pointer',
                  lineHeight: 1.45,
                }}
              >
                <input
                  type="checkbox"
                  checked={agreedRules}
                  onChange={(e) => setAgreedRules(e.target.checked)}
                  style={{ marginTop: 3 }}
                />
                <span>
                  Tanlov qoidalariga roziman: {formatSom(settings.entry_fee || 10000)} to‘lov chekini
                  Telegramdan yuboraman va faqat o‘zimga tegishli, toza ijodiy ishni yuklayman.
                </span>
              </label>

              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Yuborilmoqda...' : 'Ro‘yxatdan o‘tish'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                  Username
                </label>
                <input
                  className="input"
                  required
                  placeholder="ali_art"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                  Parol
                </label>
                <input
                  className="input"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Kirilmoqda...' : 'Kabinetga kirish'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Creator Header & Status */}
      <div className="ice-card" style={{ padding: '22px 24px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '1.4rem' }}>{profile.full_name}</h2>
              {profile.status === 'pending' && (
                <span className="badge badge-pending">
                  <Clock size={13} /> To‘lov cheki kutilmoqda
                </span>
              )}
              {profile.status === 'approved' && (
                <span className="badge badge-approved">
                  <UserCheck size={13} /> Tasdiqlangan ijodkor
                </span>
              )}
              {profile.status === 'rejected' && (
                <span className="badge badge-rejected">
                  <XCircle size={13} /> Rad etilgan
                </span>
              )}
            </div>
            <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              @{profile.username} • Telegram: {profile.telegram} • {profile.category}
            </p>
          </div>

          <button className="btn btn-ghost" onClick={handleLogout}>
            <LogOut size={16} /> Chiqish
          </button>
        </div>

        {/* Payment Verification Instructions if pending */}
        {profile.status === 'pending' && (
          <div
            className="ice-card-soft"
            style={{
              marginTop: 18,
              padding: 16,
              borderColor: 'rgba(251, 191, 36, 0.4)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div style={{ flex: '1 1 340px' }}>
              <strong style={{ color: '#fde68a', display: 'block', marginBottom: 4 }}>
                Profilingizni tasdiqlash uchun to‘lov chekini yuboring:
              </strong>
              <span style={{ fontSize: '0.9rem', color: '#e2e8f0' }}>
                Kartaga <strong>{formatSom(settings.entry_fee || 10000)}</strong> tashlang:{' '}
                <strong>{settings.card_number}</strong> ({settings.card_holder}) va chekni{' '}
                <strong>@{profile.username}</strong> yozuvi bilan Telegramdan{' '}
                <strong>{settings.telegram_admin}</strong> ga yuboring.
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-ghost" onClick={handleCopyCard}>
                <Copy size={15} /> {copied ? 'Nusxalandi' : 'Karta nusxalash'}
              </button>
              <a
                href={`https://t.me/${tgHandle}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-gold"
              >
                <Send size={15} /> Chek yuborish
              </a>
            </div>
          </div>
        )}

        {profile.status === 'rejected' && (
          <div
            className="ice-card-soft"
            style={{ marginTop: 16, padding: 14, borderColor: 'rgba(251, 113, 133, 0.45)', color: '#fecdd3' }}
          >
            <strong>Rad etilish sababi:</strong> {profile.admin_note || 'Admin bilan bog‘laning.'}
          </div>
        )}
      </div>

      {error && (
        <div
          className="ice-card-soft"
          style={{ padding: 14, borderColor: 'rgba(251, 113, 133, 0.5)', color: '#fecdd3' }}
        >
          {error}
        </div>
      )}
      {success && (
        <div
          className="ice-card-soft"
          style={{ padding: 14, borderColor: 'rgba(52, 211, 153, 0.5)', color: '#a7f3d0' }}
        >
          {success}
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Upload Work Form */}
        <div className="ice-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <ImagePlus size={21} color="#38bdf8" />
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Ijodiy ish yuklash</h3>
          </div>

          {(settings.current_day || 1) > 1 ? (
            <div className="ice-card-soft" style={{ padding: 16, color: '#fde68a' }}>
              Hozir {settings.current_day}-kun. Yangi ijod yuklash faqat 1-kunda ochiq bo‘ladi.
            </div>
          ) : (
            <form onSubmit={handleUploadWork} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                  Ijodiy ish nomi *
                </label>
                <input
                  className="input"
                  required
                  placeholder="Masalan: Qishki tong"
                  value={workTitle}
                  onChange={(e) => setWorkTitle(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                  Yo‘nalish
                </label>
                <select
                  className="select"
                  value={workCategory}
                  onChange={(e) => setWorkCategory(e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                  Qisqacha izoh (ixtiyoriy)
                </label>
                <textarea
                  className="textarea"
                  rows={3}
                  placeholder="Ishingiz haqida qisqacha yozing..."
                  value={workDesc}
                  onChange={(e) => setWorkDesc(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.86rem', marginBottom: 6, color: 'var(--text-muted)' }}>
                  Rasm yuklash (JPG, PNG, WEBP — maks 8MB) *
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="input"
                />
                {workPreview && (
                  <img
                    src={workPreview}
                    alt="Preview"
                    style={{
                      marginTop: 10,
                      width: '100%',
                      maxHeight: 210,
                      objectFit: 'cover',
                      borderRadius: 12,
                      border: '1px solid var(--border-ice)',
                    }}
                  />
                )}
              </div>

              <label
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  fontSize: '0.84rem',
                  color: '#dbeafe',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={workAgreed}
                  onChange={(e) => setWorkAgreed(e.target.checked)}
                  style={{ marginTop: 3 }}
                />
                <span>
                  Bu rasm mening shaxsiy ijodim ekanligini va har xil keraksiz/o‘g‘irlangan rasm
                  emasligini tasdiqlayman.
                </span>
              </label>

              <button className="btn btn-primary" type="submit" disabled={loading}>
                <Upload size={16} />
                {loading ? 'Yuklanmoqda...' : 'Ishni yuborish'}
              </button>
            </form>
          )}
        </div>

        {/* My Uploaded Works */}
        <div className="ice-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <ShieldCheck size={21} color="#34d399" />
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Mening yuklagan ishlarim ({myWorks.length})</h3>
          </div>

          {myWorks.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              Siz hali birorta ham ijodiy ish yuklamagansiz.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {myWorks.map((w) => (
                <div
                  key={w.id}
                  className="ice-card-soft"
                  style={{ padding: 12, display: 'flex', gap: 14, alignItems: 'center' }}
                >
                  <img
                    src={w.image_path}
                    alt={w.title}
                    style={{ width: 78, height: 78, objectFit: 'cover', borderRadius: 10 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{w.title}</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {w.status === 'pending' && (
                        <span className="badge badge-pending">
                          <Clock size={12} /> Tekshirilmoqda
                        </span>
                      )}
                      {w.status === 'approved' && (
                        <span className="badge badge-approved">
                          <CheckCircle2 size={12} /> Tasdiqlandi
                        </span>
                      )}
                      {w.status === 'rejected' && (
                        <span className="badge badge-rejected">
                          <XCircle size={12} /> Rad etildi
                        </span>
                      )}
                      {w.is_winner ? (
                        <span className="badge badge-winner">
                          <Trophy size={12} /> G‘OLIB!
                        </span>
                      ) : null}
                    </div>
                    {w.rejection_reason && (
                      <div style={{ fontSize: '0.8rem', color: '#fecdd3', marginTop: 4 }}>
                        Sabab: {w.rejection_reason}
                      </div>
                    )}
                  </div>
                  {!w.is_winner && (
                    <button
                      className="btn btn-danger"
                      style={{ padding: 8 }}
                      title="O'chirish"
                      onClick={() => handleDeleteWork(w.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
