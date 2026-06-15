import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Bell, CheckCircle2, Clock, HeartPulse, Mail, Phone, Shield, UserRound, AlertTriangle } from 'lucide-react';
import './styles.css';

const LS_KEY = 'still-here-v1';

function todayISO() {
  const d = new Date();
  d.setHours(0,0,0,0);
  return d.toISOString().slice(0,10);
}
function daysBetween(a, b) {
  const d1 = new Date(a + 'T00:00:00');
  const d2 = new Date(b + 'T00:00:00');
  return Math.floor((d2 - d1) / 86400000);
}
function loadData() {
  const defaults = {
    userName: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    thresholdDays: 2,
    privateNote: 'I may need help. Please call me first, then check on me in person if I cannot be reached.',
    lastCheckIn: null,
    history: [],
    setupDone: false
  };
  try { return { ...defaults, ...(JSON.parse(localStorage.getItem(LS_KEY)) || {}) }; }
  catch { return defaults; }
}
function saveData(data) { localStorage.setItem(LS_KEY, JSON.stringify(data)); }

function App() {
  const [data, setData] = useState(loadData);
  const [tab, setTab] = useState(data.setupDone ? 'home' : 'setup');
  const [justChecked, setJustChecked] = useState(false);
  const today = todayISO();

  const status = useMemo(() => {
    if (!data.lastCheckIn) return { kind: 'new', label: 'No check-in yet', missed: data.thresholdDays };
    const missed = daysBetween(data.lastCheckIn, today);
    if (missed === 0) return { kind: 'safe', label: 'Checked in today', missed: 0 };
    if (missed < data.thresholdDays) return { kind: 'warn', label: `${missed} day${missed === 1 ? '' : 's'} since last check-in`, missed };
    return { kind: 'danger', label: `Alert threshold reached: ${missed} days`, missed };
  }, [data.lastCheckIn, data.thresholdDays, today]);

  const update = (patch) => {
    const next = { ...data, ...patch };
    setData(next);
    saveData(next);
  };

  const checkIn = () => {
    const nextHistory = [{ date: today, time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }, ...data.history.filter(h => h.date !== today)].slice(0, 30);
    update({ lastCheckIn: today, history: nextHistory, setupDone: true });
    setJustChecked(true);
    setTimeout(() => setJustChecked(false), 1800);
  };

  const alertSubject = encodeURIComponent(`Please check on ${data.userName || 'me'}`);
  const alertBody = encodeURIComponent(`This is an emergency check-in alert for ${data.userName || 'the user'}.

They have not checked in for ${status.missed} day(s).
Last check-in: ${data.lastCheckIn || 'Never'}

Message from them:
${data.privateNote}

Please try calling them and, if needed, check on them in person or contact local emergency services.`);
  const mailto = `mailto:${data.contactEmail}?subject=${alertSubject}&body=${alertBody}`;
  const sms = `sms:${data.contactPhone}?&body=${alertBody}`;

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">Solo-living safety check-in</p>
          <h1>Still Here</h1>
          <p className="subtitle">Tap once a day. If you miss too many days, your trusted contact knows to check on you.</p>
        </div>
        <div className={`statusPill ${status.kind}`}><HeartPulse size={18}/>{status.label}</div>
      </header>

      <nav className="tabs">
        <button className={tab==='home'?'active':''} onClick={()=>setTab('home')}>Home</button>
        <button className={tab==='setup'?'active':''} onClick={()=>setTab('setup')}>Setup</button>
        <button className={tab==='history'?'active':''} onClick={()=>setTab('history')}>History</button>
      </nav>

      {tab === 'home' && <main className="grid">
        <section className="card mainCard">
          <div className="iconCircle"><Shield size={34}/></div>
          <h2>{status.kind === 'safe' ? 'You are marked safe today.' : 'Are you okay today?'}</h2>
          <p className="muted">This check-in is saved on this device. Use the alert buttons below if you want to test the emergency message.</p>
          <button className={`bigButton ${justChecked ? 'done' : ''}`} onClick={checkIn}>
            <CheckCircle2 size={26}/>{justChecked ? 'Checked in' : 'I am okay'}
          </button>
        </section>

        <section className="card">
          <h3><Clock size={18}/> Safety timer</h3>
          <div className="metric"><span>Last check-in</span><b>{data.lastCheckIn || 'Not yet'}</b></div>
          <div className="metric"><span>Alert after</span><b>{data.thresholdDays} missed days</b></div>
          <div className="progress"><div style={{width: `${Math.min(100, (status.missed / data.thresholdDays) * 100)}%`}} /></div>
          {status.kind === 'danger' && <p className="dangerText"><AlertTriangle size={16}/> Alert threshold reached. Send a test alert below or check in now.</p>}
        </section>

        <section className="card">
          <h3><UserRound size={18}/> Emergency contact</h3>
          <div className="contactBox">
            <b>{data.contactName || 'Not set'}</b>
            <span>{data.contactEmail || 'No email'}</span>
            <span>{data.contactPhone || 'No phone'}</span>
          </div>
          <div className="actions">
            <a className="miniButton" href={data.contactEmail ? mailto : '#'}><Mail size={16}/> Test email</a>
            <a className="miniButton" href={data.contactPhone ? sms : '#'}><Phone size={16}/> Test SMS</a>
          </div>
        </section>
      </main>}

      {tab === 'setup' && <main className="card formCard">
        <h2>Setup</h2>
        <label>Your name<input value={data.userName} onChange={e=>update({userName:e.target.value})} placeholder="e.g. Alex Tan" /></label>
        <label>Emergency contact name<input value={data.contactName} onChange={e=>update({contactName:e.target.value})} placeholder="e.g. Mum" /></label>
        <label>Emergency contact email<input value={data.contactEmail} onChange={e=>update({contactEmail:e.target.value})} placeholder="name@email.com" /></label>
        <label>Emergency contact phone<input value={data.contactPhone} onChange={e=>update({contactPhone:e.target.value})} placeholder="+65..." /></label>
        <label>Alert after missed days<select value={data.thresholdDays} onChange={e=>update({thresholdDays:Number(e.target.value)})}><option value="1">1 day</option><option value="2">2 days</option><option value="3">3 days</option><option value="5">5 days</option></select></label>
        <label>Emergency message<textarea value={data.privateNote} onChange={e=>update({privateNote:e.target.value})} rows="4" /></label>
        <button className="bigButton" onClick={()=>{update({setupDone:true}); setTab('home')}}>Save setup</button>
      </main>}

      {tab === 'history' && <main className="card">
        <h2>Check-in history</h2>
        {data.history.length === 0 ? <p className="muted">No check-ins yet.</p> : <div className="history">{data.history.map((h,i)=><div key={i}><span>{h.date}</span><b>{h.time}</b></div>)}</div>}
      </main>}

      <footer>Important: this app is a check-in tool, not an emergency service. For real danger, call local emergency services immediately.</footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
