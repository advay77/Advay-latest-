'use client';

import { achievements } from '@/lib/achievements';
import { profile } from '@/lib/content';
import { useExperience } from './experience';
import { Close, Lock, Star } from './icons';

export function AchievementToast() {
  const { toast, ach } = useExperience();
  if (!toast) return null;
  const a = achievements.find((x) => x.k === toast);
  if (!a) return null;
  return (
    <div className="toast" role="status" aria-live="polite" key={toast}>
      <span className="ti"><Star size={24} /></span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
        <span className="mono" style={{ fontSize: 10, opacity: 0.7 }}>Achievement unlocked · {Object.keys(ach).length}/{achievements.length}</span>
        <strong className="disp" style={{ fontSize: 20, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{a.name}</strong>
        <span style={{ fontSize: 13, opacity: 0.75 }}>{a.desc}</span>
      </span>
    </div>
  );
}

export function AchievementsPanel() {
  const { achOpen, setAchOpen, ach, unlock } = useExperience();
  if (!achOpen) return null;
  const count = Object.keys(ach).length;
  const all = count >= achievements.length;
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="ach-title">
      <button type="button" className="modal-bg" aria-label="Close achievements" onClick={() => setAchOpen(false)} />
      <div className="modal-card" style={{ width: 'min(700px, 100%)' }}>
        <div className="modal-head">
          <div>
            <span className="mono accent-text">Achievements · {count}/{achievements.length} unlocked</span>
            <h2 id="ach-title" className="disp" style={{ margin: '10px 0 0', fontSize: 'clamp(38px, 5vw, 60px)' }}>Hall of <span className="outline">fame</span></h2>
          </div>
          <button type="button" className="x-btn" aria-label="Close achievements" onClick={() => setAchOpen(false)}><Close /></button>
        </div>
        <div className="achbar" aria-hidden><span style={{ width: `${Math.round((count / achievements.length) * 100)}%` }} /></div>
        <p className="muted" style={{ margin: 0 }}>
          {all ? "You found everything. Seriously — let's work together." : 'Explore the page, play Bug Hunt and poke the terminal to unlock them all. Progress is saved on this device.'}
        </p>
        <div className="achgrid">
          {achievements.map((a) => {
            const on = Boolean(ach[a.k]);
            return (
              <div key={a.k} className={on ? 'ach on' : 'ach off'}>
                {on ? <Star /> : <Lock />}
                <strong>{on ? a.name : '???'}</strong>
                <span style={{ fontSize: 13 }}>{on ? a.desc : a.hint}</span>
              </div>
            );
          })}
        </div>
        {all ? (
          <a className="btn btn-accent mono" href={`mailto:${profile.email}`} onClick={() => unlock('hire')} style={{ alignSelf: 'flex-start', fontSize: 12 }}>100% — now let&apos;s talk →</a>
        ) : null}
      </div>
    </div>
  );
}
