import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  Copy,
  CreditCard,
  Heart,
  Send,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { CATEGORIES, apiFetch, formatSom } from '../api';

const DAY_LABELS = {
  1: { title: '1-kun: Ro‘yxatdan o‘tish va ijod yuklash', short: '1-kun • Qabul ochiq' },
  2: { title: '2-kun: Ijodlarni ko‘rib chiqish va saralash', short: '2-kun • Saralash' },
  3: { title: '3-kun: G‘olibni aniqlash va taqdirlash', short: '3-kun • Natija' },
};

export default function HomeView({ contest, works, onRefresh, onGoParticipate }) {
  const [selectedCategory, setSelectedCategory] = useState('Barchasi');
  const [previewWork, setPreviewWork] = useState(null);
  const [copied, setCopied] = useState(false);
  const [likingId, setLikingId] = useState(null);

  const settings = contest?.settings || {};
  const stats = contest?.stats || {};
  const currentDay = settings.current_day || 1;
  const maxPool = settings.max_pool || 500000;
  const collected = stats.collectedAmount || 0;
  const progressPct = Math.min(100, Math.round((collected / maxPool) * 100));

  const filteredWorks =
    selectedCategory === 'Barchasi'
      ? works
      : works.filter((w) => w.category === selectedCategory);

  const handleCopyCard = async () => {
    try {
      await navigator.clipboard.writeText(settings.card_number || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleLike = async (workId) => {
    if (likingId) return;
    setLikingId(workId);
    try {
      await apiFetch(`/api/works/${workId}/like`, { method: 'POST' });
      await onRefresh();
    } catch {
      // ignore
    } finally {
      setLikingId(null);
    }
  };

  const tgHandle = (settings.telegram_admin || '@admin_3kun').replace(/^@/, '');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Hero Section */}
      <section
        className="ice-card"
        style={{
          padding: '32px 28px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '24px',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ flex: '1 1 480px' }}>
            <div
              className="badge"
              style={{
                background: 'rgba(56, 189, 248, 0.16)',
                border: '1px solid rgba(56, 189, 248, 0.38)',
                color: '#bae6fd',
                marginBottom: '14px',
              }}
            >
              <Snowflake size={14} />
              <span>{DAY_LABELS[currentDay]?.short || '3 kunlik tanlov'}</span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)',
                lineHeight: 1.15,
                margin: '0 0 12px',
              }}
            >
              {settings.contest_title || 'Qishki Ijodkorlar Tanlovi — 3 Kun'}
            </h1>

            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '1.03rem',
                lineHeight: 1.6,
                margin: '0 0 22px',
                maxWidth: '600px',
              }}
            >
              3 kun davomida eng sara ijodiy ishingizni yuklang va{' '}
              <strong style={{ color: '#fcd34d' }}>
                {formatSom(settings.prize_amount || 200000)}
              </strong>{' '}
              bosh sovrinni qo‘lga kiriting! Tanlovda faqat{' '}
              <strong style={{ color: '#e0f2fe' }}>1 nafar g‘olib</strong> aniqlanadi.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <button className="btn btn-primary" onClick={onGoParticipate}>
                <Sparkles size={17} />
                Qatnashish & Ijod yuklash
              </button>
              <a
                href={`https://t.me/${tgHandle}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                <Send size={16} />
                Chek yuborish ({settings.telegram_admin})
              </a>
            </div>
          </div>

          {/* Prize & Pool Box */}
          <div
            className="ice-card-soft"
            style={{
              flex: '0 1 360px',
              width: '100%',
              padding: '22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Bosh yutuq (1 ta g‘olib)
                </div>
                <div
                  className="font-display"
                  style={{ fontSize: '1.7rem', fontWeight: 800, color: '#fcd34d' }}
                >
                  {formatSom(settings.prize_amount || 200000)}
                </div>
              </div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: 'var(--accent-gold-bg)',
                  border: '1px solid rgba(251, 191, 36, 0.35)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fcd34d',
                }}
              >
                <Trophy size={24} />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.9rem',
                paddingTop: '10px',
                borderTop: '1px solid rgba(148, 213, 255, 0.14)',
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>Qatnashish badali:</span>
              <strong style={{ color: '#bae6fd' }}>{formatSom(settings.entry_fee || 10000)}</strong>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.84rem',
                  marginBottom: '6px',
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>
                  <Users size={14} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} />
                  Qatnashchilar ({stats.approvedCreators || 0} / {stats.maxParticipants || 50})
                </span>
                <span style={{ color: '#7dd3fc', fontWeight: 600 }}>
                  {formatSom(collected)} / {formatSom(maxPool)}
                </span>
              </div>
              <div
                style={{
                  height: 10,
                  borderRadius: 999,
                  background: 'rgba(4, 16, 33, 0.75)',
                  overflow: 'hidden',
                  border: '1px solid rgba(148, 213, 255, 0.15)',
                }}
              >
                <div
                  style={{
                    width: `${progressPct}%`,
                    height: '100%',
                    background: stats.isPoolFull
                      ? 'linear-gradient(90deg, #fb7185, #f59e0b)'
                      : 'linear-gradient(90deg, #38bdf8, #34d399)',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 6 }}>
                {stats.isPoolFull
                  ? "500 000 so'm limit to'ldi — yangi qatnashchilar qabuli yopildi."
                  : `Yana ${stats.remainingSlots ?? 50} ta bo'sh o'rin qoldi (maks. 500 000 so'mgacha).`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Winner Spotlight (if announced) */}
      {stats.winnerWork && (
        <section
          className="ice-card"
          style={{
            padding: '24px',
            borderColor: 'rgba(251, 191, 36, 0.5)',
            background:
              'linear-gradient(135deg, rgba(251, 191, 36, 0.12), rgba(15, 38, 66, 0.85))',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
            <img
              src={stats.winnerWork.image_path}
              alt={stats.winnerWork.title}
              style={{
                width: 140,
                height: 140,
                objectFit: 'cover',
                borderRadius: 16,
                border: '2px solid rgba(251, 191, 36, 0.7)',
              }}
            />
            <div style={{ flex: 1, minWidth: 220 }}>
              <div className="badge badge-winner" style={{ marginBottom: 8 }}>
                <Award size={14} /> TANLOV G‘OLIBI • {formatSom(settings.prize_amount || 200000)}
              </div>
              <h2 style={{ margin: '0 0 6px', fontSize: '1.5rem' }}>{stats.winnerWork.title}</h2>
              <p style={{ margin: '0 0 8px', color: 'var(--text-muted)' }}>
                Muallif: <strong style={{ color: '#fff' }}>{stats.winnerWork.creator_name}</strong> (
                {stats.winnerWork.creator_telegram}) • {stats.winnerWork.category}
              </p>
              {stats.winnerWork.description && (
                <p style={{ margin: 0, fontSize: '0.92rem', color: '#e2e8f0' }}>
                  {stats.winnerWork.description}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 3-Day Timeline */}
      <section className="grid-3">
        {[
          {
            day: 1,
            title: '1-kun: Ro‘yxatdan o‘tish va yuklash',
            desc: "Hamma ijodkorlar ro'yxatdan o'tadi, 10 000 so'm to'lov chekini Telegramdan yuboradi va ijodiy ishini yuklaydi.",
          },
          {
            day: 2,
            title: '2-kun: Ijodlarni ko‘rib chiqish',
            desc: 'Yuklangan barcha ijodiy ishlar adolatli tartibda ko‘rib chiqiladi, baholanadi va saralanadi.',
          },
          {
            day: 3,
            title: '3-kun: G‘olibni aniqlash',
            desc: `Eng munosib 1 ta ijodkor g‘olib deb topiladi va ${formatSom(settings.prize_amount || 200000)} yutuqni qo‘lga kiritadi!`,
          },
        ].map((item) => {
          const active = currentDay === item.day;
          const passed = currentDay > item.day;
          return (
            <div
              key={item.day}
              className="ice-card"
              style={{
                padding: '20px',
                borderColor: active
                  ? 'rgba(56, 189, 248, 0.6)'
                  : passed
                  ? 'rgba(52, 211, 153, 0.35)'
                  : 'var(--border-ice)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
              >
                <span
                  className="badge"
                  style={{
                    background: active
                      ? 'rgba(56, 189, 248, 0.2)'
                      : passed
                      ? 'rgba(52, 211, 153, 0.15)'
                      : 'rgba(148, 213, 255, 0.08)',
                    color: active ? '#7dd3fc' : passed ? '#a7f3d0' : 'var(--text-muted)',
                  }}
                >
                  <Calendar size={13} />
                  {active ? 'Hozirgi bosqich' : passed ? 'Yakunlandi' : 'Navbatdagi bosqich'}
                </span>
                {passed && <CheckCircle2 size={18} color="#34d399" />}
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: '1.08rem' }}>{item.title}</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {item.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* Rules & Payment Info */}
      <section className="grid-2">
        <div className="ice-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <ShieldAlert size={22} color="#fb7185" />
            <h2 style={{ margin: 0, fontSize: '1.22rem' }}>Qat’iy Qoidalar (Eslatma!)</h2>
          </div>
          <ul
            style={{
              margin: 0,
              paddingLeft: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
              color: '#dbeafe',
              fontSize: '0.93rem',
              lineHeight: 1.5,
            }}
          >
            <li>
              <strong>Faqat o‘z ijodingizni yuklang:</strong> Internetdan ko‘chirilgan, o‘g‘irlangan
              yoki AI/boshqalarga tegishli rasmlarni yuklash taqiqlanadi.
            </li>
            <li>
              <strong>Har xil keraksiz rasmlar mumkin emas:</strong> Memlar, reklama, behayo,
              haqoratli yoki mavzuga aloqasiz tasvirlar darhol o‘chiriladi va profil bloklanadi.
            </li>
            <li>
              <strong>Admin moderatsiyasi:</strong> Barcha profillar va yuklangan ishlar admin
              tomonidan tekshirilib tasdiqlanganidan keyingina galereyada ko‘rinadi.
            </li>
            <li>
              <strong>Limit va yutuq:</strong> Jami 500 000 so‘m yig‘ilguncha (50 ta ishtirokchi)
              qabul qilinadi. Yutuq — 200 000 so‘m, faqat 1 ta g‘olibga beriladi.
            </li>
          </ul>
        </div>

        <div className="ice-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <CreditCard size={22} color="#38bdf8" />
            <h2 style={{ margin: 0, fontSize: '1.22rem' }}>To‘lov va Tasdiqlash Tartibi</h2>
          </div>
          <p style={{ margin: '0 0 14px', color: 'var(--text-muted)', fontSize: '0.93rem', lineHeight: 1.5 }}>
            1. Saytda ro‘yxatdan o‘ting. <br />
            2. Quyidagi kartaga <strong>{formatSom(settings.entry_fee || 10000)}</strong> o‘tkazing.{' '}
            <br />
            3. To‘lov chekini (skrinshot) va username’ingizni Telegram orqali adminga yuboring — admin
            tekshirib profilingizni tasdiqlaydi!
          </p>

          <div
            className="ice-card-soft"
            style={{
              padding: '14px 16px',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              marginBottom: 12,
            }}
          >
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Karta egasi: {settings.card_holder}
              </div>
              <div
                className="font-display"
                style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '0.04em' }}
              >
                {settings.card_number}
              </div>
            </div>
            <button className="btn btn-ghost" onClick={handleCopyCard} style={{ padding: '8px 12px' }}>
              <Copy size={15} />
              {copied ? 'Nusxalandi!' : 'Nusxalash'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', color: '#fde68a' }}>
            <AlertTriangle size={16} />
            <span>
              Chekni yuborish uchun Telegram:{' '}
              <a
                href={`https://t.me/${tgHandle}`}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: 'underline', fontWeight: 700 }}
              >
                {settings.telegram_admin}
              </a>
            </span>
          </div>
        </div>
      </section>

      {/* Public Gallery */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Tasdiqlangan Ijodlar Galereyasi</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Faqat to‘lovi va sifati admin tomonidan tasdiqlangan ijodiy ishlar ko‘rsatiladi
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {['Barchasi', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '7px 13px', fontSize: '0.84rem' }}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredWorks.length === 0 ? (
          <div className="ice-card" style={{ padding: '42px 20px', textAlign: 'center' }}>
            <Snowflake size={34} color="#7dd3fc" style={{ marginBottom: 10 }} />
            <h3 style={{ margin: '0 0 6px' }}>Hozircha tasdiqlangan ijodlar yo‘q</h3>
            <p style={{ margin: '0 0 16px', color: 'var(--text-muted)' }}>
              Birinchi bo‘lib ro‘yxatdan o‘ting va qishki ijodingizni yuklang!
            </p>
            <button className="btn btn-primary" onClick={onGoParticipate}>
              Hoziroq qatnashish
            </button>
          </div>
        ) : (
          <div className="grid-gallery">
            {filteredWorks.map((work) => (
              <article
                key={work.id}
                className="ice-card"
                style={{
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  borderColor: work.is_winner ? 'rgba(251, 191, 36, 0.65)' : undefined,
                }}
              >
                <div
                  style={{ position: 'relative', cursor: 'pointer', aspectRatio: '4 / 3', overflow: 'hidden' }}
                  onClick={() => setPreviewWork(work)}
                >
                  <img
                    src={work.image_path}
                    alt={work.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  {work.is_winner ? (
                    <span
                      className="badge badge-winner"
                      style={{ position: 'absolute', top: 10, left: 10 }}
                    >
                      <Trophy size={13} /> G‘OLIB
                    </span>
                  ) : null}
                  <span
                    className="badge"
                    style={{
                      position: 'absolute',
                      bottom: 10,
                      left: 10,
                      background: 'rgba(5, 16, 32, 0.78)',
                      color: '#bae6fd',
                    }}
                  >
                    {work.category}
                  </span>
                </div>

                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                  <h3 style={{ margin: 0, fontSize: '1.08rem' }}>{work.title}</h3>
                  {work.description && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.86rem',
                        color: 'var(--text-muted)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {work.description}
                    </p>
                  )}

                  <div
                    style={{
                      marginTop: 'auto',
                      paddingTop: 10,
                      borderTop: '1px solid rgba(148, 213, 255, 0.12)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '0.84rem',
                    }}
                  >
                    <span style={{ color: '#dbeafe', fontWeight: 500 }}>
                      {work.creator_name}
                    </span>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: '5px 10px', fontSize: '0.82rem' }}
                      disabled={likingId === work.id}
                      onClick={() => handleLike(work.id)}
                    >
                      <Heart size={14} color="#fb7185" />
                      {work.likes}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {previewWork && (
        <div
          onClick={() => setPreviewWork(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 8, 18, 0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 50,
            display: 'grid',
            placeItems: 'center',
            padding: 20,
          }}
        >
          <div
            className="ice-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 760, width: '100%', overflow: 'hidden', position: 'relative' }}
          >
            <button
              className="btn btn-ghost"
              onClick={() => setPreviewWork(null)}
              style={{ position: 'absolute', top: 12, right: 12, padding: 8, zIndex: 2 }}
            >
              <X size={18} />
            </button>
            <img
              src={previewWork.image_path}
              alt={previewWork.title}
              style={{ width: '100%', maxHeight: '65vh', objectFit: 'contain', background: '#030b16' }}
            />
            <div style={{ padding: 20 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                <span className="badge badge-approved">{previewWork.category}</span>
                {previewWork.is_winner ? (
                  <span className="badge badge-winner">
                    <Trophy size={13} /> G‘olib
                  </span>
                ) : null}
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.3rem' }}>{previewWork.title}</h3>
              <p style={{ margin: '0 0 8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Ijodkor: <strong style={{ color: '#fff' }}>{previewWork.creator_name}</strong> (
                {previewWork.creator_telegram})
              </p>
              {previewWork.description && (
                <p style={{ margin: 0, color: '#e2e8f0', fontSize: '0.95rem', lineHeight: 1.5 }}>
                  {previewWork.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
