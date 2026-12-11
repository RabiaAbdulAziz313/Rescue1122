import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { openDB } from "idb";
import {
  Activity, AlertTriangle, Ambulance, ArrowUpRight, Bell, Bluetooth,
  CheckCircle2, ChevronRight, Clock3, Flame, Globe2, HeartPulse, Home,
  Languages, LifeBuoy, LocateFixed, MapPin, Menu, MessageSquare, Phone,
  Radio, Settings, Shield, ShieldCheck, Siren, Wifi, WifiOff, X
} from "lucide-react";
import "./style.css";

const dbPromise = openDB("rescue1122-db", 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains("alerts")) db.createObjectStore("alerts", { keyPath: "id" });
  }
});
const uid = () => `R1122-${Date.now().toString().slice(-8)}`;
const categories = [
  { id: "medical", title: "Medical emergency", ur: "طبی امداد", Icon: HeartPulse, color: "red" },
  { id: "fire", title: "Fire incident", ur: "آگ لگنے کا واقعہ", Icon: Flame, color: "orange" },
  { id: "accident", title: "Road accident", ur: "ٹریفک حادثہ", Icon: Ambulance, color: "blue" },
  { id: "rescue", title: "Rescue assistance", ur: "ریسکیو مدد", Icon: LifeBuoy, color: "purple" }
];

function App() {
  const [page, setPage] = useState("home");
  const [alerts, setAlerts] = useState([]);
  const [category, setCategory] = useState("medical");
  const [location, setLocation] = useState(null);
  const [locStatus, setLocStatus] = useState("Location not captured");
  const [online, setOnline] = useState(navigator.onLine);
  const [holding, setHolding] = useState(false);
  const [language, setLanguage] = useState("en");
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const holdTimer = useRef(null);
  const [bluetoothStatus, setBluetoothStatus] = useState("Not connected");

  const isUrdu = language === "ur";
  const t = (en, ur) => isUrdu ? ur : en;

  useEffect(() => {
    const refresh = async () => {
      const db = await dbPromise;
      setAlerts(await db.getAll("alerts"));
    };
    refresh();
    const onOnline = () => { setOnline(true); syncPending(); };
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => { });
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      clearTimeout(holdTimer.current);
    };
  }, []);

  async function syncPending() {
    const db = await dbPromise;
    const all = await db.getAll("alerts");
    // No API is configured in this starter. Keep records safely stored until an API endpoint is added.
    setAlerts(all);
  }

  const stats = useMemo(() => ({
    total: alerts.length,
    pending: alerts.filter(a => a.status === "Pending sync").length,
    resolved: alerts.filter(a => a.status === "Resolved").length
  }), [alerts]);

  function captureLocation() {
    if (!navigator.geolocation) {
      setLocStatus("GPS is not supported by this browser");
      return;
    }
    setLocStatus("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      p => {
        const loc = { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy) };
        setLocation(loc);
        setLocStatus(`Location captured · ±${loc.accuracy}m`);
      },
      e => setLocStatus(e.code === 1 ? "Location permission denied" : "Location unavailable"),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 }
    );
  }

  function localAlarm() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [0, 0.35, 0.7].forEach((delay, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.value = i % 2 ? 880 : 660;
        gain.gain.value = 0.08;
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.22);
      });
      setTimeout(() => ctx.close(), 1400);
    } catch { }
    if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 500]);
  }
  async function triggerSOS() {
    localAlarm();
    const alert = {
      id: uid(), category, createdAt: new Date().toISOString(),
      location, status: "Pending sync",
      source: "Mobile app",
      message: "Emergency assistance requested"
    };
    const db = await dbPromise;
    await db.put("alerts", alert);
    setAlerts(await db.getAll("alerts"));
    setToast("SOS saved on this device. Network delivery is not configured yet.");
    setPage("alerts");
    setTimeout(() => setToast(""), 5000);
  }

  function startHold() {
    setHolding(true);
    holdTimer.current = setTimeout(() => {
      setHolding(false);
      triggerSOS();
    }, 1800);
  }
  function cancelHold() {
    setHolding(false);
    clearTimeout(holdTimer.current);
  }

  async function connectBluetooth() {
    if (!navigator.bluetooth) {
      setBluetoothStatus("Web Bluetooth unavailable — use supported Android Chrome or native app");
      return;
    }
    try {
      const device = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: [] });
      setBluetoothStatus(`Selected: ${device.name || "Bluetooth device"}. Siren protocol still needs ESP32 firmware.`);
    } catch (e) {
      setBluetoothStatus(e.name === "NotFoundError" ? "No device selected" : "Bluetooth permission or connection unavailable");
    }
  }

  async function resolveAlert(id) {
    const db = await dbPromise;
    const a = await db.get("alerts", id);
    if (!a) return;
    await db.put("alerts", { ...a, status: "Resolved" });
    setAlerts(await db.getAll("alerts"));
  }

  const nav = [
    { id: "home", label: t("Overview", "جائزہ"), Icon: Home },
    { id: "alerts", label: t("Emergency alerts", "ہنگامی الرٹس"), Icon: Bell },
    { id: "devices", label: t("Connected devices", "منسلک ڈیوائسز"), Icon: Bluetooth }
  ];

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><ShieldCheck size={25} /></div>
        <div><strong>RESCUE <span>1122</span></strong><small>EMERGENCY RESPONSE</small></div>
        <button className="icon-btn close-menu" onClick={() => setMenuOpen(false)}><X /></button>
      </div>
      <div className="side-label">{t("WORKSPACE", "ورک اسپیس")}</div>
      <nav>{nav.map(n => <button key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => { setPage(n.id); setMenuOpen(false); }}><n.Icon size={19} /><span>{n.label}</span>{n.id === "alerts" && alerts.length > 0 && <b>{alerts.length}</b>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="secure-card"><div className="secure-icon"><Shield size={17} /></div><strong>{t("Your safety matters", "آپ کی حفاظت اہم ہے")}</strong><p>{t("Emergency alerts are stored securely on this device.", "ہنگامی الرٹس اس ڈیوائس میں محفوظ ہوتے ہیں۔")}</p></div>
        <div className="profile"><div className="avatar">U</div><div><strong>{t("App User", "ایپ صارف")}</strong><small>{t("Community member", "کمیونٹی ممبر")}</small></div><Settings size={17} className="muted" />
        </div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="top-left">
          <button className="icon-btn mobile-menu" onClick={() => setMenuOpen(true)}><Menu /></button>
          <div><div className="eyebrow">RESCUE 1122 / {page.toUpperCase()}</div><h1>{page === "home" ? t("Emergency overview", "ہنگامی جائزہ") : page === "alerts" ? t("Emergency alerts", "ہنگامی الرٹس") : t("Connected devices", "منسلک ڈیوائسز")}</h1></div>
        </div>
        <div className="top-actions">
          <div className={`network-pill ${online ? "online" : "offline"}`}>{online ? <Wifi size={15} /> : <WifiOff size={15} />}<span>{online ? t("Online", "آن لائن") : t("Offline mode", "آف لائن موڈ")}</span></div>
          <button className="language-btn" onClick={() => setLanguage(isUrdu ? "en" : "ur")}><Languages size={17} />{isUrdu ? "English" : "اردو"}</button>
        </div>
      </header>

      {page === "home" && <div className="content">
        <section className="welcome-row">
          <div><div className="live-label"><span className="live-dot" /> {t("EMERGENCY ASSISTANCE", "ہنگامی امداد")}</div><h2>{t("Help is one tap away.", "مدد اب صرف ایک بٹن کی دوری پر ہے۔")}</h2><p>{t("Choose an emergency type, then press and hold SOS to request assistance.", "ہنگامی صورتحال منتخب کریں، پھر مدد کے لیے SOS بٹن دبائے رکھیں۔")}</p></div>
          <div className="welcome-badge"><ShieldCheck size={25} /><span>{t("Ready when you need it", "ضرورت کے وقت تیار")}</span></div>
        </section>

        <div className="dashboard-grid">
          <section className="panel sos-panel">
            <div className="panel-heading"><div><span className="section-kicker">01 / EMERGENCY</span><h3>{t("Request immediate help", "فوری مدد طلب کریں")}</h3></div><span className="secure-tag"><ShieldCheck size={14} /> {t("Secure", "محفوظ")}</span></div>
            <div className="sos-wrap">
              <button className={`sos-button ${holding ? "holding" : ""}`} onPointerDown={startHold} onPointerUp={cancelHold} onPointerLeave={cancelHold} onContextMenu={e => e.preventDefault()} aria-label="Press and hold SOS">
                <span className="sos-ring ring-one" /><span className="sos-ring ring-two" />
                <span className="sos-inner"><Siren size={37} /><strong>SOS</strong><small>{holding ? t("KEEP HOLDING…", "دبائے رکھیں…") : t("HOLD TO ALERT", "الرٹ کے لیے دبائیں")}</small></span>
              </button>
            </div>
            <div className="hold-hint"><span className="hold-line" />{t("Press and hold for 2 seconds to activate", "فعال کرنے کے لیے 2 سیکنڈ دبائے رکھیں")}<span className="hold-line" /></div>
            <div className="emergency-types"><div className="type-label">{t("SELECT EMERGENCY TYPE", "ہنگامی صورتحال منتخب کریں")}</div><div className="type-grid">{categories.map(c => <button key={c.id} onClick={() => setCategory(c.id)} className={`type-card ${category === c.id ? "selected" : ""}`}><span className={`type-icon ${c.color}`}><c.Icon size={20} /></span><span>{isUrdu ? c.ur : c.title}</span><span className="type-check">{category === c.id && <CheckCircle2 size={15} />}</span></button>)}</div></div>
            <div className="sos-foot"><span><ShieldCheck size={15} /> {t("Only use for real emergencies", "صرف حقیقی ہنگامی صورتحال میں استعمال کریں")}</span><span>R1122 · 01</span></div>
          </section>

          <div className="right-column">
            <section className="panel location-panel">
              <div className="panel-heading"><div><span className="section-kicker">02 / YOUR LOCATION</span><h3>{t("Location status", "مقام کی صورتحال")}</h3></div><span className="location-pin"><MapPin size={18} /></span></div>
              <div className="map-placeholder"><div className="map-grid" /><div className="map-pin"><MapPin size={25} fill="currentColor" /></div><div className="map-label">{location ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : t("Location preview", "مقام کا پیش منظر")}</div></div>
              <div className="location-status"><span className={`status-dot ${location ? "good" : ""}`} /><span>{locStatus}</span></div>
              <button className="outline-btn full" onClick={captureLocation}><LocateFixed size={16} />{t("Capture my location", "میرا مقام حاصل کریں")}</button>
              {location && <a className="map-link" target="_blank" rel="noreferrer" href={`https://maps.google.com/?q=${location.lat},${location.lng}`}>Open in Google Maps <ArrowUpRight size={14} /></a>}
            </section>
            <section className="panel status-panel">
              <div className="panel-heading"><div><span className="section-kicker">03 / CONNECTIVITY</span><h3>{t("Communication status", "رابطے کی صورتحال")}</h3></div><Activity size={19} className="muted" /></div>
              <div className="connect-row"><span className="connect-icon"><Wifi size={17} /></span><div><strong>{t("Internet connection", "انٹرنیٹ کنکشن")}</strong><small>{online ? t("Available", "دستیاب") : t("Unavailable · alerts stored locally", "دستیاب نہیں · الرٹس محفوظ ہیں")}</small></div><span className={`mini-status ${online ? "ok" : "warn"}`}>{online ? "ACTIVE" : "OFFLINE"}</span></div>
              <div className="connect-row"><span className="connect-icon blue"><Bluetooth size={17} /></span><div><strong>Bluetooth siren</strong><small>{bluetoothStatus}</small></div><span className="mini-status neutral">SETUP</span></div>
              <div className="connect-row"><span className="connect-icon gold"><MessageSquare size={17} /></span><div><strong>SMS fallback</strong><small>{t("Device messaging integration required", "ڈیوائس انٹیگریشن درکار ہے")}</small></div><span className="mini-status neutral">READY LATER</span></div>
            </section>
          </div>
        </div>
        <section className="stats-grid">
          <div className="stat-card"><span className="stat-icon red"><Bell size={19} /></span><div><small>{t("Total saved alerts", "کل محفوظ الرٹس")}</small><strong>{stats.total}</strong></div><span className="stat-caption">ON THIS DEVICE</span></div>
          <div className="stat-card"><span className="stat-icon amber"><Clock3 size={19} /></span><div><small>{t("Pending sync", "سنک کے منتظر")}</small><strong>{stats.pending}</strong></div><span className="stat-caption">LOCAL QUEUE</span></div>
          <div className="stat-card"><span className="stat-icon green"><CheckCircle2 size={19} /></span><div><small>{t("Resolved", "حل شدہ")}</small><strong>{stats.resolved}</strong></div><span className="stat-caption">TRACKED ALERTS</span></div>
        </section>
      </div>}

      {page === "alerts" && <div className="content">
        <div className="page-intro"><div><h2>{t("Alert history", "الرٹس کی تاریخ")}</h2><p>{t("Emergency records saved on this device.", "اس ڈیوائس میں محفوظ ہنگامی ریکارڈ۔")}</p></div><span className="count-chip">{alerts.length} {t("records", "ریکارڈز")}</span></div>
        {alerts.length === 0 ? <div className="empty-state"><div className="empty-icon"><Bell size={27} /></div><h3>{t("No emergency alerts yet", "ابھی کوئی ہنگامی الرٹ نہیں")}</h3><p>{t("When an SOS is triggered, its record will appear here.", "SOS فعال ہونے پر اس کا ریکارڈ یہاں نظر آئے گا۔")}</p><button className="primary-btn" onClick={() => setPage("home")}>Go to overview <ChevronRight size={16} /></button></div> :
          <div className="panel alert-list">{[...alerts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(a => <div className="alert-row" key={a.id}><div className="alert-symbol"><AlertTriangle size={20} /></div><div className="alert-main"><strong>{categories.find(c => c.id === a.category)?.title || "Emergency alert"}</strong><small>{a.id} · {new Date(a.createdAt).toLocaleString()}</small><small>{a.location ? `${a.location.lat.toFixed(5)}, ${a.location.lng.toFixed(5)}` : "Location not captured"}</small></div><span className={`alert-status ${a.status === "Resolved" ? "resolved" : ""}`}>{a.status}</span>{a.location && <a target="_blank" rel="noreferrer" href={`https://maps.google.com/?q=${a.location.lat},${a.location.lng}`} className="icon-btn"><ArrowUpRight size={17} /></a>}<button className="resolve-btn" onClick={() => resolveAlert(a.id)}>Resolve</button></div>)}</div>}
      </div>}

      {page === "devices" && <div className="content">
        <div className="page-intro"><div><h2>{t("Community devices", "کمیونٹی ڈیوائسز")}</h2><p>{t("Connect a nearby siren device for local alerts.", "قریبی سائرن ڈیوائس کو مقامی الرٹس کے لیے منسلک کریں۔")}</p></div></div>
        <div className="device-grid">
          <div className="panel device-card"><div className="device-art"><Radio size={39} /><span className="device-orbit" /></div><span className="device-tag">IOT / BLUETOOTH LE</span><h3>ESP32 Community Siren</h3><p>{t("An ESP32 board with a buzzer or siren can act as a nearby community alert point. Hardware firmware and a supported mobile connection are required.", "بزر یا سائرن کے ساتھ ESP32 قریبی کمیونٹی الرٹ پوائنٹ بن سکتا ہے۔ اس کے لیے ہارڈویئر پروگرام اور موبائل کنکشن درکار ہیں۔")}</p><div className="device-state"><span className="status-dot" />{bluetoothStatus}</div><button className="primary-btn full" onClick={connectBluetooth}><Bluetooth size={17} />{t("Find Bluetooth device", "بلوٹوتھ ڈیوائس تلاش کریں")}</button></div>
          <div className="panel how-card"><span className="section-kicker">HOW IT WORKS</span><h3>{t("Your first IoT setup", "آپ کا پہلا IoT سیٹ اپ")}</h3><ol><li><b>ESP32 board</b><span>Small programmable microcontroller.</span></li><li><b>Buzzer / siren</b><span>Produces the audible warning.</span></li><li><b>Power source</b><span>USB power bank or safe regulated supply.</span></li><li><b>Firmware</b><span>Listens for a defined Bluetooth command.</span></li></ol><div className="note-box"><AlertTriangle size={17} /><span>{t("Bluetooth discovery is only a device-selection demo here. It does not yet send a siren activation command.", "یہاں بلوٹوتھ صرف ڈیوائس منتخب کرنے کا ڈیمو ہے؛ ابھی سائرن چلانے کا کمانڈ نہیں بھیجتا۔")}</span></div></div>
        </div>
      </div>}

      <footer className="footer"><span>© 2026 Rescue 1122 · Smart Emergency Response</span><span><ShieldCheck size={14} /> {t("Prototype · Not an official Rescue 1122 service", "پروٹوٹائپ · سرکاری ریسکیو سروس نہیں")}</span></footer>
    </main>
    {toast && <div className="toast"><CheckCircle2 size={18} />{toast}<button onClick={() => setToast("")}><X size={16} /></button></div>}
    {menuOpen && <div className="scrim" onClick={() => setMenuOpen(false)} />}
  </div>;
}
createRoot(document.getElementById("root")).render(<App />);
