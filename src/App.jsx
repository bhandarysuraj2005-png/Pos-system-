import React, { useState, useEffect, useMemo, useRef } from "react";

/* ============ ForgePOS — AI-powered restaurant OS (pitch demo) ============
   Brand: Signal Red #A52019 · Bone White #F9F6EE · Ink #1C1A17
   Type:  Syne (display) · Inter (body) · JetBrains Mono (data)
=========================================================================== */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
:root{--red:#A52019;--bone:#F9F6EE;--ink:#1C1A17;--ink2:#262320;--line:#E7E1D3;--mut:#8A8578;--ok:#2E7D4F;--warn:#C77E1F;--card:#FFFFFF;}
*{box-sizing:border-box}
.fp{font-family:Inter,system-ui,sans-serif;color:var(--ink);background:var(--bone)}
.fd{font-family:Syne,sans-serif}
.fm{font-family:'JetBrains Mono',monospace}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px}
.dcard{background:var(--ink2);color:var(--bone);border:1px solid #3A362F;border-radius:14px}
.btn{border:1px solid var(--line);background:#fff;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:600;cursor:pointer;transition:all .15s}
.btn:hover{border-color:var(--ink)}
.btn-red{background:var(--red);color:#fff;border-color:var(--red)}
.btn-red:hover{background:#8C1A14}
.btn-ink{background:var(--ink);color:var(--bone);border-color:var(--ink)}
.btn:disabled{opacity:.4;cursor:not-allowed}
.pill{display:inline-flex;align-items:center;gap:5px;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:600}
.navbtn{display:flex;align-items:center;gap:10px;width:100%;padding:9px 12px;border-radius:9px;border:none;background:transparent;color:#B7B1A4;font-size:13px;font-weight:500;cursor:pointer;text-align:left;transition:all .15s}
.navbtn:hover{color:var(--bone);background:#2A2723}
.navbtn.on{background:var(--red);color:#fff;font-weight:600}
.inp{border:1px solid var(--line);border-radius:9px;padding:8px 11px;font-size:13px;background:#fff;width:100%;font-family:Inter}
.inp:focus{outline:2px solid var(--red);outline-offset:-1px}
.tick{overflow:hidden;white-space:nowrap}
.tick>div{display:inline-block;animation:tk 40s linear infinite;padding-left:100%}
@keyframes tk{to{transform:translateX(-100%)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
.live{animation:pulse 1.6s infinite}
@keyframes scan{0%{top:0}100%{top:100%}}
.scanline{position:absolute;left:0;right:0;height:2px;background:rgba(165,32,25,.65);animation:scan 3.4s linear infinite}
@media(prefers-reduced-motion:reduce){.tick>div,.live,.scanline{animation:none}}
.thead{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);font-weight:600}
.row{border-bottom:1px solid var(--line)}
.row:hover{background:#FCFAF4}
::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:#D8D2C2;border-radius:8px}
`;

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 });

/* ------------------------------ mock data ------------------------------ */
const MENU = [
  { cat: "Starters", items: [
    { id: "m1", name: "Paneer Tikka", price: 280, cost: 96, veg: 1, station: "Tandoor" },
    { id: "m2", name: "Chicken 65", price: 320, cost: 118, veg: 0, station: "Fry" },
    { id: "m3", name: "Veg Spring Rolls", price: 220, cost: 71, veg: 1, station: "Fry" },
    { id: "m4", name: "Tandoori Prawns", price: 480, cost: 205, veg: 0, station: "Tandoor" },
    { id: "m5", name: "Dahi Ke Kebab", price: 260, cost: 84, veg: 1, station: "Fry" },
  ]},
  { cat: "Mains", items: [
    { id: "m6", name: "Butter Chicken", price: 420, cost: 156, veg: 0, station: "Wok" },
    { id: "m7", name: "Paneer Lababdar", price: 360, cost: 121, veg: 1, station: "Wok" },
    { id: "m8", name: "Dal Makhani", price: 290, cost: 74, veg: 1, station: "Wok" },
    { id: "m9", name: "Hyderabadi Biryani", price: 390, cost: 148, veg: 0, station: "Wok" },
    { id: "m10", name: "Malai Kofta", price: 340, cost: 108, veg: 1, station: "Wok" },
  ]},
  { cat: "Breads", items: [
    { id: "m11", name: "Butter Naan", price: 65, cost: 16, veg: 1, station: "Tandoor" },
    { id: "m12", name: "Garlic Naan", price: 80, cost: 21, veg: 1, station: "Tandoor" },
    { id: "m13", name: "Laccha Paratha", price: 75, cost: 19, veg: 1, station: "Tandoor" },
  ]},
  { cat: "Beverages", items: [
    { id: "m14", name: "Masala Chaas", price: 90, cost: 22, veg: 1, station: "Bar" },
    { id: "m15", name: "Fresh Lime Soda", price: 110, cost: 24, veg: 1, station: "Bar" },
    { id: "m16", name: "Cold Coffee", price: 160, cost: 47, veg: 1, station: "Bar" },
  ]},
  { cat: "Desserts", items: [
    { id: "m17", name: "Gulab Jamun (2pc)", price: 140, cost: 38, veg: 1, station: "Dessert" },
    { id: "m18", name: "Rasmalai", price: 160, cost: 46, veg: 1, station: "Dessert" },
    { id: "m19", name: "Kulfi Falooda", price: 190, cost: 58, veg: 1, station: "Dessert" },
  ]},
];
const ALL_ITEMS = MENU.flatMap((c) => c.items);
const PAIR = { m6: "Garlic Naan", m8: "Butter Naan", m9: "Masala Chaas", m1: "Fresh Lime Soda", m7: "Laccha Paratha", m2: "Cold Coffee" };

const SECTIONS = ["Main Floor", "Terrace", "Private Dining"];
const initialTables = () => {
  const t = {};
  const mk = (sec, n, cap) => Array.from({ length: n }, (_, i) => { const id = sec[0] + (i + 1); t[id] = { id, sec, cap, status: "free", amt: 0 }; });
  mk("Main Floor", 10, 4); mk("Terrace", 6, 2); mk("Private Dining", 4, 8);
  ["M2","M5","M8","T3","P1"].forEach((id, i) => { t[id].status = "occupied"; t[id].amt = [1240, 860, 2380, 540, 4620][i]; });
  t["M3"].status = "billed"; t["M3"].amt = 1710; t["T5"].status = "reserved"; t["P3"].status = "reserved";
  return t;
};

const CUSTOMERS = [
  { id: 1, name: "Ananya Rao", phone: "98450 21134", visits: 24, spend: 41200, pts: 2060, tier: "Gold", churn: 8, last: "2d ago", bday: "Jul 19" },
  { id: 2, name: "Vikram Mehta", phone: "99012 88540", visits: 17, spend: 28900, pts: 1445, tier: "Gold", churn: 12, last: "5d ago", bday: "Sep 02" },
  { id: 3, name: "Priya Sharma", phone: "97318 44092", visits: 11, spend: 15600, pts: 780, tier: "Silver", churn: 64, last: "34d ago", bday: "Jul 14" },
  { id: 4, name: "Rohit Kulkarni", phone: "98867 10233", visits: 8, spend: 9800, pts: 490, tier: "Silver", churn: 71, last: "41d ago", bday: "Nov 23" },
  { id: 5, name: "Sneha Iyer", phone: "96329 55871", visits: 31, spend: 56400, pts: 2820, tier: "Platinum", churn: 4, last: "Yesterday", bday: "Mar 08" },
  { id: 6, name: "Arjun Nair", phone: "90084 32217", visits: 5, spend: 6200, pts: 310, tier: "Bronze", churn: 58, last: "26d ago", bday: "Dec 30" },
  { id: 7, name: "Kavya Reddy", phone: "98801 67449", visits: 14, spend: 21300, pts: 1065, tier: "Silver", churn: 22, last: "8d ago", bday: "Aug 11" },
];

const INV = [
  { id: 1, name: "Paneer", stock: 4.2, unit: "kg", daily: 3.1, vendor: "Nandini Dairy", price: 340 },
  { id: 2, name: "Chicken (curry cut)", stock: 11.5, unit: "kg", daily: 6.4, vendor: "Zorabian Farms", price: 260 },
  { id: 3, name: "Basmati Rice", stock: 32, unit: "kg", daily: 5.2, vendor: "Metro Wholesale", price: 145 },
  { id: 4, name: "Butter (Amul)", stock: 2.4, unit: "kg", daily: 2.2, vendor: "Nandini Dairy", price: 520 },
  { id: 5, name: "Tomatoes", stock: 7.8, unit: "kg", daily: 5.5, vendor: "HOPCOMS", price: 42 },
  { id: 6, name: "Cream", stock: 3.1, unit: "L", daily: 1.9, vendor: "Nandini Dairy", price: 310 },
  { id: 7, name: "Atta (flour)", stock: 18, unit: "kg", daily: 4.0, vendor: "Metro Wholesale", price: 48 },
  { id: 8, name: "Cooking Oil", stock: 6.5, unit: "L", daily: 3.3, vendor: "Metro Wholesale", price: 165 },
];
const WASTAGE = [
  { item: "Tomatoes", qty: "1.2 kg", reason: "Spoilage", cost: 50, when: "Today 09:10" },
  { item: "Cream", qty: "0.4 L", reason: "Expired", cost: 124, when: "Yesterday" },
  { item: "Butter Chicken", qty: "2 portions", reason: "Wrong order", cost: 312, when: "Yesterday" },
];

const CAMS = [
  { id: "CAM-01", zone: "Billing Counter", modules: ["Theft watch"], status: "online" },
  { id: "CAM-02", zone: "Main Floor", modules: ["Occupancy"], status: "online" },
  { id: "CAM-03", zone: "Entrance", modules: ["Queue"], status: "online" },
  { id: "CAM-04", zone: "Kitchen Pass", modules: ["Portion check"], status: "offline" },
];
const VISION_EVENTS = [
  { t: "19:42", cam: "CAM-01", sev: "high", msg: "Bill voided after payment collected — counter 2. Clip saved." },
  { t: "19:31", cam: "CAM-02", sev: "info", msg: "Table M7 seated (4 guests). Floor map updated automatically." },
  { t: "19:18", cam: "CAM-03", sev: "warn", msg: "Queue at 6 guests · est. wait 14 min. Suggest opening counter 2." },
  { t: "18:56", cam: "CAM-01", sev: "warn", msg: "Cash drawer opened with no active bill." },
  { t: "18:40", cam: "CAM-04", sev: "info", msg: "Portion variance on Biryani −8% vs standard (within tolerance)." },
];

const STAFF = [
  { name: "Suraj K.", role: "Owner", shift: "—", status: "on" },
  { name: "Ramesh P.", role: "Cashier", shift: "12:00–21:00", status: "on" },
  { name: "Divya S.", role: "Captain", shift: "12:00–21:00", status: "on" },
  { name: "Imran K.", role: "Head Chef", shift: "11:00–20:00", status: "on" },
  { name: "Lakshmi V.", role: "Steward", shift: "16:00–23:00", status: "off" },
];
const AUDIT = [
  { t: "19:44", who: "Ramesh P.", what: "Discount 10% applied on #00181 (coupon FORGE10)" },
  { t: "19:42", who: "Ramesh P.", what: "Bill #00179 voided — flagged by AI Vision" },
  { t: "19:10", who: "Divya S.", what: "Table M4 → M6 transfer" },
  { t: "18:52", who: "Suraj K.", what: "Menu item 86'd: Tandoori Prawns (stock)" },
  { t: "18:31", who: "Imran K.", what: "KOT #212 recalled to kitchen" },
];

const SALES7 = [38200, 41500, 36900, 44800, 52300, 61200, 58400];
const FCAST3 = [63500, 47200, 45100];
const HOURLY = [2,4,7,12,18,14,9,6,8,15,26,31,24,16];

/* ---------------------------- tiny UI atoms ---------------------------- */
const Pill = ({ tone = "mut", children }) => {
  const map = { ok: ["#E5F2E9", "#2E7D4F"], warn: ["#F9EEDC", "#8A5A12"], red: ["#F7E4E2", "#A52019"], mut: ["#EFEBDF", "#6E6a5e"], ink: ["#1C1A17", "#F9F6EE"] };
  const [bg, fg] = map[tone];
  return <span className="pill" style={{ background: bg, color: fg }}>{children}</span>;
};
const Stat = ({ label, value, sub, tone }) => (
  <div className="card" style={{ padding: "14px 16px", flex: 1, minWidth: 150 }}>
    <div className="thead">{label}</div>
    <div className="fm" style={{ fontSize: 24, fontWeight: 600, marginTop: 4 }}>{value}</div>
    {sub && <div style={{ fontSize: 11.5, color: tone === "red" ? "var(--red)" : tone === "ok" ? "var(--ok)" : "var(--mut)", marginTop: 2, fontWeight: 600 }}>{sub}</div>}
  </div>
);
const H = ({ title, sub, right }) => (
  <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
    <div>
      <div className="fd" style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.01em" }}>{title}</div>
      {sub && <div style={{ fontSize: 13, color: "var(--mut)", marginTop: 2 }}>{sub}</div>}
    </div>
    {right}
  </div>
);
const Spark = ({ data, w = 120, h = 34, stroke = "var(--red)", dash }) => {
  const mx = Math.max(...data), mn = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - 3 - ((v - mn) / (mx - mn || 1)) * (h - 6)}`).join(" ");
  return <svg width={w} height={h}><polyline points={pts} fill="none" stroke={stroke} strokeWidth="2" strokeDasharray={dash} strokeLinecap="round" /></svg>;
};
const Gauge = ({ v }) => {
  const a = (v / 100) * 180, r = 46, cx = 55, cy = 55;
  const rad = (Math.PI * (180 - a)) / 180, x = cx + r * Math.cos(rad), y = cy - r * Math.sin(rad);
  return (
    <svg width="110" height="66" viewBox="0 0 110 66">
      <path d="M9 55 A46 46 0 0 1 101 55" fill="none" stroke="#3A362F" strokeWidth="9" strokeLinecap="round" />
      <path d={`M9 55 A46 46 0 0 1 ${x} ${y}`} fill="none" stroke={v > 70 ? "#5FB07C" : v > 45 ? "#E0A33E" : "#E06058"} strokeWidth="9" strokeLinecap="round" />
      <text x="55" y="54" textAnchor="middle" fill="#F9F6EE" fontSize="21" fontWeight="700" fontFamily="'JetBrains Mono'">{v}</text>
    </svg>
  );
};
const Toast = ({ msg }) => !msg ? null : (
  <div style={{ position: "fixed", bottom: 22, left: "50%", transform: "translateX(-50%)", background: "var(--ink)", color: "var(--bone)", padding: "11px 20px", borderRadius: 12, fontSize: 13, fontWeight: 600, zIndex: 99, boxShadow: "0 10px 30px rgba(0,0,0,.3)" }}>{msg}</div>
);
const Modal = ({ open, onClose, title, children, w = 440 }) => !open ? null : (
  <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(28,26,23,.55)", zIndex: 90, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
    <div className="card" onClick={(e) => e.stopPropagation()} style={{ width: w, maxWidth: "100%", maxHeight: "86vh", overflow: "auto", padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div className="fd" style={{ fontSize: 17, fontWeight: 700 }}>{title}</div>
        <button className="btn" style={{ padding: "3px 10px" }} onClick={onClose}>✕</button>
      </div>
      {children}
    </div>
  </div>
);
const Think = ({ label = "AI analysing…" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--mut)", fontSize: 12.5, fontWeight: 600 }}>
    <span className="live" style={{ width: 8, height: 8, borderRadius: 99, background: "var(--red)", display: "inline-block" }} /> {label}
  </div>
);

/* ================================ BILLING =============================== */
function Billing({ ctx }) {
  const [cat, setCat] = useState("Starters");
  const [q, setQ] = useState("");
  const [lines, setLines] = useState([]);
  const [otype, setOtype] = useState("Dine-in");
  const [table, setTable] = useState("M4");
  const [disc, setDisc] = useState(0);
  const [coupon, setCoupon] = useState("");
  const [pay, setPay] = useState(false);
  const [split, setSplit] = useState(false);
  const [splitN, setSplitN] = useState(2);
  const [mode, setMode] = useState(null);
  const [done, setDone] = useState(false);
  const [upsell, setUpsell] = useState(null);
  const [thinking, setThinking] = useState(false);

  const items = useMemo(() => {
    if (q) return ALL_ITEMS.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()));
    return MENU.find((c) => c.cat === cat).items;
  }, [cat, q]);

  const add = (it) => {
    setLines((L) => {
      const f = L.find((l) => l.id === it.id);
      return f ? L.map((l) => (l.id === it.id ? { ...l, qty: l.qty + 1 } : l)) : [...L, { ...it, qty: 1 }];
    });
  };
  const bump = (id, d) => setLines((L) => L.map((l) => (l.id === id ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0));

  useEffect(() => {
    if (lines.length < 1) { setUpsell(null); return; }
    const anchor = lines.find((l) => PAIR[l.id] && !lines.some((x) => x.name === PAIR[l.id]));
    if (!anchor) { setUpsell(null); return; }
    setThinking(true); setUpsell(null);
    const t = setTimeout(() => { setThinking(false); setUpsell({ name: PAIR[anchor.id], with: anchor.name }); }, 700);
    return () => clearTimeout(t);
  }, [lines]);

  const sub = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const dAmt = Math.min(sub, disc);
  const gst = (sub - dAmt) * 0.05;
  const total = sub - dAmt + gst;

  const applyCoupon = () => {
    const c = coupon.trim().toUpperCase();
    if (c === "FORGE10") { setDisc(Math.round(sub * 0.1)); ctx.toast("Coupon applied — 10% off"); }
    else if (c === "WELCOME50") { setDisc(50); ctx.toast("Coupon applied — ₹50 off"); }
    else ctx.toast("Coupon not recognised");
  };

  const sendKOT = () => {
    if (!lines.length) return;
    ctx.pushKOT({ table: otype === "Dine-in" ? table : otype, items: lines.map((l) => ({ name: l.name, qty: l.qty, station: l.station })) });
    if (otype === "Dine-in") ctx.setTableStatus(table, "occupied", total);
    ctx.toast("KOT sent to kitchen · printed on QZ Tray");
  };
  const hold = () => { if (!lines.length) return; ctx.hold({ id: Date.now(), table, otype, lines, total }); setLines([]); setDisc(0); ctx.toast("Order held — resume anytime"); };
  const charge = (m) => { setMode(m); setTimeout(() => setDone(true), 800); };
  const finish = (via) => {
    setPay(false); setDone(false); setMode(null);
    if (otype === "Dine-in") ctx.setTableStatus(table, "free", 0);
    setLines([]); setDisc(0); setCoupon("");
    ctx.toast(via === "wa" ? "Paid · receipt sent on WhatsApp" : via === "print" ? "Paid · receipt printing" : "Payment recorded");
  };

  return (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ flex: "1 1 480px", minWidth: 0 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap", alignItems: "center" }}>
          <input className="inp" placeholder="Search menu or scan barcode / QR…" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 260 }} />
          {MENU.map((c) => (
            <button key={c.cat} className="btn" onClick={() => { setCat(c.cat); setQ(""); }}
              style={cat === c.cat && !q ? { background: "var(--ink)", color: "var(--bone)", borderColor: "var(--ink)" } : {}}>{c.cat}</button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 10 }}>
          {items.map((it) => (
            <button key={it.id} onClick={() => add(it)} className="card" style={{ padding: 12, textAlign: "left", cursor: "pointer", border: "1px solid var(--line)" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ width: 10, height: 10, border: `1.5px solid ${it.veg ? "#2E7D4F" : "#A52019"}`, display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: 2 }}>
                  <span style={{ width: 4, height: 4, borderRadius: 99, background: it.veg ? "#2E7D4F" : "#A52019" }} /></span>
                <span className="thead">{it.station}</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: 13.5, margin: "8px 0 4px" }}>{it.name}</div>
              <div className="fm" style={{ fontSize: 13, color: "var(--red)", fontWeight: 600 }}>{inr(it.price)}</div>
            </button>
          ))}
        </div>
        {(thinking || upsell) && (
          <div className="dcard" style={{ marginTop: 14, padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {thinking ? <Think label="AI pairing engine…" /> : (
              <>
                <div style={{ fontSize: 13 }}><span style={{ color: "#E0A33E", fontWeight: 700 }}>AI upsell · </span>Guests ordering {upsell.with} add <b>{upsell.name}</b> 68% of the time.</div>
                <button className="btn btn-red" onClick={() => add(ALL_ITEMS.find((i) => i.name === upsell.name))}>Add {upsell.name}</button>
              </>
            )}
          </div>
        )}
        {ctx.held.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div className="thead" style={{ marginBottom: 6 }}>Held orders</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {ctx.held.map((h) => (
                <button key={h.id} className="btn" onClick={() => { setLines(h.lines); setTable(h.table); setOtype(h.otype); ctx.unhold(h.id); }}>
                  ▸ {h.otype === "Dine-in" ? h.table : h.otype} · <span className="fm">{inr(h.total)}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ width: 340, flexShrink: 0, padding: 16, position: "sticky", top: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="fd" style={{ fontWeight: 700, fontSize: 15 }}>Order <span className="fm" style={{ color: "var(--mut)", fontWeight: 500 }}>#00183</span></div>
          <Pill tone="ok">Offline-safe</Pill>
        </div>
        <div style={{ display: "flex", gap: 6, margin: "12px 0" }}>
          {["Dine-in", "Takeaway", "Delivery"].map((t) => (
            <button key={t} className="btn" style={{ flex: 1, padding: "6px 4px", fontSize: 12, ...(otype === t ? { background: "var(--red)", color: "#fff", borderColor: "var(--red)" } : {}) }} onClick={() => setOtype(t)}>{t}</button>
          ))}
        </div>
        {otype === "Dine-in" && (
          <select className="inp" value={table} onChange={(e) => setTable(e.target.value)} style={{ marginBottom: 10 }}>
            {Object.values(ctx.tables).map((t) => <option key={t.id} value={t.id}>Table {t.id} · {t.sec} ({t.status})</option>)}
          </select>
        )}
        <div style={{ minHeight: 120, maxHeight: 240, overflow: "auto" }}>
          {lines.length === 0 && <div style={{ color: "var(--mut)", fontSize: 13, padding: "26px 0", textAlign: "center" }}>Tap items, scan a code, or resume a held order.</div>}
          {lines.map((l) => (
            <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: "1px solid var(--line)" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{l.name}</div>
                <div className="fm" style={{ fontSize: 11.5, color: "var(--mut)" }}>{inr(l.price)} × {l.qty}</div>
              </div>
              <button className="btn" style={{ padding: "2px 9px" }} onClick={() => bump(l.id, -1)}>−</button>
              <span className="fm" style={{ width: 18, textAlign: "center", fontSize: 13 }}>{l.qty}</span>
              <button className="btn" style={{ padding: "2px 9px" }} onClick={() => bump(l.id, 1)}>+</button>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6, margin: "10px 0" }}>
          <input className="inp" placeholder="Coupon (try FORGE10)" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
          <button className="btn" onClick={applyCoupon}>Apply</button>
        </div>
        <div className="fm" style={{ fontSize: 12.5, display: "grid", gap: 4 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--mut)" }}>Subtotal</span><span>{inr(sub)}</span></div>
          {dAmt > 0 && <div style={{ display: "flex", justifyContent: "space-between", color: "var(--ok)" }}><span>Discount</span><span>−{inr(dAmt)}</span></div>}
          <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--mut)" }}>CGST 2.5% + SGST 2.5%</span><span>{inr(gst)}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 700, borderTop: "1px solid var(--line)", paddingTop: 7, marginTop: 3 }}><span>Total</span><span>{inr(total)}</span></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 12 }}>
          <button className="btn" onClick={hold} disabled={!lines.length}>Hold</button>
          <button className="btn" onClick={() => setSplit(true)} disabled={!lines.length}>Split</button>
          <button className="btn" onClick={sendKOT} disabled={!lines.length}>KOT →</button>
        </div>
        <button className="btn btn-red" style={{ width: "100%", marginTop: 8, padding: "11px" }} disabled={!lines.length} onClick={() => setPay(true)}>
          Charge {inr(total)}
        </button>
      </div>

      <Modal open={split} onClose={() => setSplit(false)} title="Split bill">
        <div style={{ fontSize: 13, color: "var(--mut)", marginBottom: 10 }}>Split equally, by item, or by seat. Equal split shown:</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Ways</span>
          {[2, 3, 4].map((n) => <button key={n} className="btn" style={splitN === n ? { background: "var(--ink)", color: "#fff" } : {}} onClick={() => setSplitN(n)}>{n}</button>)}
        </div>
        {Array.from({ length: splitN }).map((_, i) => (
          <div key={i} className="fm" style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--line)", fontSize: 13 }}>
            <span>Guest {i + 1}</span><span style={{ fontWeight: 700 }}>{inr(total / splitN)}</span>
          </div>
        ))}
        <button className="btn btn-red" style={{ width: "100%", marginTop: 14 }} onClick={() => { setSplit(false); setPay(true); }}>Collect {splitN} payments</button>
      </Modal>

      <Modal open={pay} onClose={() => { setPay(false); setDone(false); setMode(null); }} title={done ? "Payment received" : "Take payment"}>
        {!done ? (
          <>
            <div className="fm" style={{ fontSize: 26, fontWeight: 700, marginBottom: 14 }}>{inr(total)}</div>
            {mode ? <Think label={`Waiting on ${mode}…`} /> : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {["Cash", "UPI", "Card", "Wallet", "Swiggy/Zomato", "Pay later"].map((m) => (
                  <button key={m} className="btn" style={{ padding: "14px 8px" }} onClick={() => charge(m)}>{m}</button>
                ))}
              </div>
            )}
            <div style={{ fontSize: 11.5, color: "var(--mut)", marginTop: 12 }}>Cash drawer opens on cash · gateway via Razorpay (Admin → Integrations)</div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 13.5, marginBottom: 14 }}><b>{mode}</b> · {inr(total)} settled. Send receipt:</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <button className="btn btn-red" onClick={() => finish("wa")}>WhatsApp</button>
              <button className="btn" onClick={() => finish("print")}>Print</button>
              <button className="btn" onClick={() => finish()}>Skip</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

/* ================================ TABLES ================================ */
function Tables({ ctx }) {
  const [sec, setSec] = useState("Main Floor");
  const [sel, setSel] = useState(null);
  const [wait, setWait] = useState([{ n: "Party of 4 · Rahul", t: "12 min" }, { n: "Party of 2 · Meera", t: "5 min" }]);
  const [name, setName] = useState("");
  const list = Object.values(ctx.tables).filter((t) => t.sec === sec);
  const col = { free: "#FFFFFF", occupied: "#F7E4E2", billed: "#F9EEDC", reserved: "#ECEFF7" };
  const dot = { free: "var(--ok)", occupied: "var(--red)", billed: "var(--warn)", reserved: "#4C5FA3" };
  const counts = Object.values(ctx.tables).reduce((a, t) => ((a[t.status] = (a[t.status] || 0) + 1), a), {});

  const act = (fn, msg) => { fn(); setSel(null); ctx.toast(msg); };
  return (
    <div>
      <H title="Tables & Floor" sub="Live occupancy synced from AI Vision · CAM-02"
        right={<div style={{ display: "flex", gap: 8 }}>{["free", "occupied", "billed", "reserved"].map((s) => (
          <span key={s} className="pill" style={{ background: "#fff", border: "1px solid var(--line)", color: "var(--ink)" }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, background: dot[s] }} />{counts[s] || 0} {s}</span>))}</div>} />
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 460px" }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {SECTIONS.map((s) => <button key={s} className="btn" style={sec === s ? { background: "var(--ink)", color: "#fff", borderColor: "var(--ink)" } : {}} onClick={() => setSec(s)}>{s}</button>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(120px,1fr))", gap: 10 }}>
            {list.map((t) => (
              <button key={t.id} onClick={() => setSel(t)} className="card" style={{ padding: 12, cursor: "pointer", background: col[t.status], textAlign: "left" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="fd" style={{ fontWeight: 700, fontSize: 16 }}>{t.id}</span>
                  <span className={t.status === "occupied" ? "live" : ""} style={{ width: 9, height: 9, borderRadius: 99, background: dot[t.status] }} />
                </div>
                <div style={{ fontSize: 11, color: "var(--mut)", marginTop: 5 }}>{t.cap} seats · {t.status}</div>
                {t.amt > 0 && <div className="fm" style={{ fontSize: 12.5, fontWeight: 700, marginTop: 3 }}>{inr(t.amt)}</div>}
              </button>
            ))}
          </div>
        </div>
        <div style={{ width: 300, flexShrink: 0, display: "grid", gap: 12 }}>
          <div className="card" style={{ padding: 14 }}>
            <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Reservations · tonight</div>
            {[["20:00", "T5", "Anniversary · Kapoor ×2"], ["20:30", "P3", "Corporate · Zenlabs ×8"]].map(([t, tb, n]) => (
              <div key={tb} style={{ display: "flex", gap: 10, padding: "7px 0", borderBottom: "1px solid var(--line)", fontSize: 12.5 }}>
                <span className="fm" style={{ fontWeight: 700 }}>{t}</span><Pill tone="mut">{tb}</Pill><span style={{ color: "var(--mut)" }}>{n}</span>
              </div>
            ))}
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Waitlist <span className="fm" style={{ color: "var(--mut)", fontWeight: 500 }}>({wait.length})</span></div>
            {wait.map((w, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 12.5, borderBottom: "1px solid var(--line)" }}>
                <span>{w.n}</span>
                <button className="btn" style={{ padding: "1px 9px", fontSize: 11.5 }} onClick={() => { setWait(wait.filter((_, j) => j !== i)); ctx.toast("Guest seated · SMS sent"); }}>Seat</button>
              </div>
            ))}
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <input className="inp" placeholder="Add party…" value={name} onChange={(e) => setName(e.target.value)} />
              <button className="btn" onClick={() => { if (name) { setWait([...wait, { n: name, t: "just now" }]); setName(""); } }}>Add</button>
            </div>
          </div>
          <div className="dcard" style={{ padding: 14, fontSize: 12.5 }}>
            <span style={{ color: "#E0A33E", fontWeight: 700 }}>AI queue watch · </span>6 in queue at entrance. Predicted 92% occupancy by 20:15 — hold walk-ins for Private Dining.
          </div>
        </div>
      </div>

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `Table ${sel.id} — ${sel.status}` : ""}>
        {sel && (
          <div style={{ display: "grid", gap: 8 }}>
            {sel.amt > 0 && <div className="fm" style={{ fontSize: 15 }}>Running bill: <b>{inr(sel.amt)}</b></div>}
            <button className="btn btn-red" onClick={() => { ctx.go("Billing"); ctx.toast(`Table ${sel.id} loaded in billing`); }}>Open in billing</button>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button className="btn" onClick={() => act(() => {}, `Transfer started — pick target table`)}>Transfer table</button>
              <button className="btn" onClick={() => act(() => {}, `Merge started — bills will combine`)}>Merge bills</button>
              <button className="btn" onClick={() => act(() => ctx.setTableStatus(sel.id, "billed", sel.amt), "Bill printed")}>Print bill</button>
              <button className="btn" onClick={() => act(() => ctx.setTableStatus(sel.id, "free", 0), "Table cleared")}>Clear table</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ================================ KITCHEN =============================== */
function Kitchen({ ctx }) {
  const [st, setSt] = useState("All");
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick((x) => x + 1), 10000); return () => clearInterval(i); }, []);
  const mins = (ts) => Math.max(0, Math.round((Date.now() - ts) / 60000));
  const kots = ctx.kots.filter((k) => st === "All" || k.items.some((i) => i.station === st));
  const stations = ["All", "Tandoor", "Wok", "Fry", "Bar", "Dessert"];
  const tone = (k) => (mins(k.ts) > 14 ? "var(--red)" : mins(k.ts) > 8 ? "var(--warn)" : "var(--ok)");
  return (
    <div>
      <H title="Kitchen Display" sub={`${ctx.kots.length} open tickets · avg prep 11 min · KOT auto-routes by station`}
        right={<div style={{ display: "flex", gap: 6 }}>{stations.map((s) => <button key={s} className="btn" style={st === s ? { background: "var(--ink)", color: "#fff" } : {}} onClick={() => setSt(s)}>{s}</button>)}</div>} />
      {kots.length === 0 && <div className="card" style={{ padding: 40, textAlign: "center", color: "var(--mut)", fontSize: 13.5 }}>No open tickets. Send a KOT from Billing and it appears here instantly.</div>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(230px,1fr))", gap: 12 }}>
        {kots.map((k) => (
          <div key={k.id} className="card" style={{ padding: 0, overflow: "hidden", borderTop: `4px solid ${tone(k)}` }}>
            <div style={{ padding: "10px 13px", display: "flex", justifyContent: "space-between", borderBottom: "1px dashed var(--line)" }}>
              <span className="fd" style={{ fontWeight: 700 }}>{k.table}</span>
              <span className="fm" style={{ fontSize: 12, color: tone(k), fontWeight: 700 }}>#{k.id} · {mins(k.ts)}m</span>
            </div>
            <div style={{ padding: "8px 13px" }}>
              {k.items.map((i, ix) => (
                <div key={ix} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "4px 0" }}>
                  <span><b className="fm">{i.qty}×</b> {i.name}</span><span className="thead">{i.station}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 6, padding: "10px 13px", borderTop: "1px solid var(--line)" }}>
              {k.status === "new" ? (
                <button className="btn" style={{ flex: 1 }} onClick={() => ctx.kotStatus(k.id, "cooking")}>Start cooking</button>
              ) : (
                <button className="btn btn-red" style={{ flex: 1 }} onClick={() => { ctx.bumpKOT(k.id); ctx.toast(`KOT #${k.id} ready · captain notified`); }}>Ready — bump</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =============================== INVENTORY ============================== */
function Inventory({ ctx }) {
  const [tab, setTab] = useState("Stock");
  const [po, setPo] = useState([]);
  const [fc, setFc] = useState(null);
  const [busy, setBusy] = useState(false);
  const days = (i) => (i.stock / i.daily).toFixed(1);
  const status = (i) => (days(i) < 1.5 ? "red" : days(i) < 3 ? "warn" : "ok");
  const reorder = (i) => { if (!po.find((p) => p.id === i.id)) { setPo([...po, { ...i, qty: Math.ceil(i.daily * 5) }]); ctx.toast(`${i.name} added to purchase order`); } };
  const runForecast = () => {
    setBusy(true); setFc(null);
    setTimeout(() => { setBusy(false); setFc("Weekend uplift of +31% expected (IPL final, Sun). Paneer and Butter run out Saturday evening at current stock — the draft PO covers 5 days including the spike. Tomato prices trending +12% this week; buying 2 days early saves ≈ ₹340."); }, 1200);
  };
  return (
    <div>
      <H title="Inventory & Procurement" sub="Auto-deducts on every KOT via recipe mapping · multi-outlet ready"
        right={<button className="btn btn-ink" onClick={runForecast}>Run AI stock forecast</button>} />
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        {["Stock", "Purchase orders", "Wastage", "Recipe costs"].map((t) => (
          <button key={t} className="btn" style={tab === t ? { background: "var(--ink)", color: "#fff" } : {}} onClick={() => setTab(t)}>{t}{t === "Purchase orders" && po.length ? ` (${po.length})` : ""}</button>
        ))}
      </div>
      {(busy || fc) && (
        <div className="dcard" style={{ padding: "13px 16px", marginBottom: 14, fontSize: 13, lineHeight: 1.55 }}>
          {busy ? <Think label="Forecasting demand from 90 days of sales, weather & events…" /> : <><span style={{ color: "#E0A33E", fontWeight: 700 }}>AI forecast · </span>{fc}</>}
        </div>
      )}
      {tab === "Stock" && (
        <div className="card" style={{ overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr className="thead" style={{ textAlign: "left" }}>
              {["Ingredient", "On hand", "Daily use", "Days left (AI)", "Status", ""].map((h) => <th key={h} style={{ padding: "11px 14px" }}>{h}</th>)}</tr></thead>
            <tbody>
              {INV.map((i) => (
                <tr key={i.id} className="row">
                  <td style={{ padding: "10px 14px", fontWeight: 600 }}>{i.name}<div style={{ fontSize: 11, color: "var(--mut)", fontWeight: 400 }}>{i.vendor}</div></td>
                  <td className="fm" style={{ padding: "10px 14px" }}>{i.stock} {i.unit}</td>
                  <td className="fm" style={{ padding: "10px 14px", color: "var(--mut)" }}>{i.daily} {i.unit}</td>
                  <td className="fm" style={{ padding: "10px 14px", fontWeight: 700 }}>{days(i)}d</td>
                  <td style={{ padding: "10px 14px" }}><Pill tone={status(i)}>{status(i) === "red" ? "Reorder now" : status(i) === "warn" ? "Low" : "Healthy"}</Pill></td>
                  <td style={{ padding: "10px 14px" }}><button className="btn" style={{ fontSize: 12 }} onClick={() => reorder(i)}>+ PO</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === "Purchase orders" && (
        <div className="card" style={{ padding: 16 }}>
          {po.length === 0 ? <div style={{ color: "var(--mut)", fontSize: 13 }}>No draft PO. Add items from Stock, or run the AI forecast for suggestions.</div> : (
            <>
              {po.map((p) => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--line)", fontSize: 13 }}>
                  <span><b>{p.name}</b> · {p.qty} {p.unit} <span style={{ color: "var(--mut)" }}>from {p.vendor}</span></span>
                  <span className="fm" style={{ fontWeight: 700 }}>{inr(p.qty * p.price)}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, alignItems: "center" }}>
                <span className="fm" style={{ fontWeight: 700 }}>Total {inr(po.reduce((s, p) => s + p.qty * p.price, 0))}</span>
                <button className="btn btn-red" onClick={() => { setPo([]); ctx.toast("PO sent to vendors on WhatsApp"); }}>Send PO on WhatsApp</button>
              </div>
            </>
          )}
        </div>
      )}
      {tab === "Wastage" && (
        <div className="card" style={{ padding: 16 }}>
          {WASTAGE.map((w, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--line)", fontSize: 13 }}>
              <span><b>{w.item}</b> · {w.qty} <Pill tone="warn">{w.reason}</Pill></span>
              <span className="fm" style={{ color: "var(--red)", fontWeight: 700 }}>−{inr(w.cost)} <span style={{ color: "var(--mut)", fontWeight: 400 }}>{w.when}</span></span>
            </div>
          ))}
          <div style={{ fontSize: 12.5, color: "var(--mut)", marginTop: 10 }}>AI wastage watch: tomato spoilage is 2.1× outlet average — reduce Tuesday order by 3 kg.</div>
        </div>
      )}
      {tab === "Recipe costs" && (
        <div className="card" style={{ overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr className="thead" style={{ textAlign: "left" }}>{["Dish", "Sell", "Food cost", "Margin", "Engineering"].map((h) => <th key={h} style={{ padding: "11px 14px" }}>{h}</th>)}</tr></thead>
            <tbody>
              {ALL_ITEMS.slice(0, 8).map((d) => {
                const m = Math.round(((d.price - d.cost) / d.price) * 100);
                return (
                  <tr key={d.id} className="row">
                    <td style={{ padding: "10px 14px", fontWeight: 600 }}>{d.name}</td>
                    <td className="fm" style={{ padding: "10px 14px" }}>{inr(d.price)}</td>
                    <td className="fm" style={{ padding: "10px 14px" }}>{inr(d.cost)} ({Math.round((d.cost / d.price) * 100)}%)</td>
                    <td className="fm" style={{ padding: "10px 14px", fontWeight: 700, color: m > 65 ? "var(--ok)" : "var(--warn)" }}>{m}%</td>
                    <td style={{ padding: "10px 14px" }}><Pill tone={m > 68 ? "ok" : "warn"}>{m > 68 ? "Star — promote" : "Re-price / re-engineer"}</Pill></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* =============================== CUSTOMERS ============================== */
function Customers({ ctx }) {
  const [sel, setSel] = useState(null);
  const [offer, setOffer] = useState(null);
  const [busy, setBusy] = useState(false);
  const winback = (c) => {
    setSel(c); setBusy(true); setOffer(null);
    setTimeout(() => { setBusy(false); setOffer(`Hi ${c.name.split(" ")[0]}! We miss you at Forge Kitchen 🍽 Your favourite ${c.id % 2 ? "Paneer Lababdar" : "Butter Chicken"} + a free dessert is on us this week — show this message. Valid till Sunday. (${c.pts} points waiting!)`); }, 1100);
  };
  const risky = CUSTOMERS.filter((c) => c.churn > 50);
  return (
    <div>
      <H title="Customers & Loyalty" sub="Every bill builds a profile · segments update nightly" right={<button className="btn btn-ink" onClick={() => ctx.toast("Customer CSV exported")}>Export CSV</button>} />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <Stat label="Customers" value="1,847" sub="+62 this month" tone="ok" />
        <Stat label="Repeat rate" value="43%" sub="Industry avg 27%" tone="ok" />
        <Stat label="Avg lifetime value (AI)" value="₹18.4k" sub="+₹1.2k QoQ" tone="ok" />
        <Stat label="At churn risk" value={risky.length} sub="Win-back drafted below" tone="red" />
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div className="card" style={{ flex: "1 1 480px", overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr className="thead" style={{ textAlign: "left" }}>{["Guest", "Visits", "Spend", "Points", "Tier", "Churn risk (AI)", ""].map((h) => <th key={h} style={{ padding: "11px 14px" }}>{h}</th>)}</tr></thead>
            <tbody>
              {CUSTOMERS.map((c) => (
                <tr key={c.id} className="row">
                  <td style={{ padding: "10px 14px" }}><b>{c.name}</b><div className="fm" style={{ fontSize: 11, color: "var(--mut)" }}>{c.phone} · last {c.last}</div></td>
                  <td className="fm" style={{ padding: "10px 14px" }}>{c.visits}</td>
                  <td className="fm" style={{ padding: "10px 14px" }}>{inr(c.spend)}</td>
                  <td className="fm" style={{ padding: "10px 14px" }}>{c.pts}</td>
                  <td style={{ padding: "10px 14px" }}><Pill tone={c.tier === "Platinum" ? "ink" : c.tier === "Gold" ? "warn" : "mut"}>{c.tier}</Pill></td>
                  <td style={{ padding: "10px 14px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <div style={{ width: 52, height: 5, background: "var(--line)", borderRadius: 9 }}>
                        <div style={{ width: `${c.churn}%`, height: 5, borderRadius: 9, background: c.churn > 50 ? "var(--red)" : c.churn > 25 ? "var(--warn)" : "var(--ok)" }} />
                      </div>
                      <span className="fm" style={{ fontSize: 11.5, fontWeight: 700 }}>{c.churn}%</span>
                    </div>
                  </td>
                  <td style={{ padding: "10px 14px" }}>{c.churn > 50 && <button className="btn" style={{ fontSize: 11.5 }} onClick={() => winback(c)}>Win back</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ width: 300, flexShrink: 0, display: "grid", gap: 12 }}>
          <div className="card" style={{ padding: 14 }}>
            <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Loyalty program</div>
            <div style={{ fontSize: 12.5, display: "grid", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--mut)" }}>Earn rate</span><b className="fm">5% of bill</b></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--mut)" }}>Tiers</span><b>Bronze → Platinum</b></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--mut)" }}>Wallet balance issued</span><b className="fm">₹1.14L</b></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "var(--mut)" }}>Redemption rate</span><b className="fm">61%</b></div>
            </div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Campaigns</div>
            {[["Birthday (auto)", "Priya S. turns a year older Jul 14", true], ["Anniversary (auto)", "2 guests this week", true], ["Weekend WhatsApp blast", "1,847 recipients", false]].map(([n, d, on], i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid var(--line)", fontSize: 12.5 }}>
                <div><b>{n}</b><div style={{ color: "var(--mut)", fontSize: 11.5 }}>{d}</div></div>
                <Pill tone={on ? "ok" : "mut"}>{on ? "Live" : "Draft"}</Pill>
              </div>
            ))}
            <button className="btn btn-red" style={{ width: "100%", marginTop: 10 }} onClick={() => ctx.toast("Weekend blast scheduled · Sat 11:00")}>Schedule weekend blast</button>
          </div>
        </div>
      </div>
      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `Win back ${sel.name}` : ""}>
        {busy ? <Think label="AI drafting a personalised offer from order history…" /> : offer && (
          <>
            <div className="card" style={{ padding: 14, fontSize: 13.5, lineHeight: 1.6, background: "#F3F8F1" }}>{offer}</div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button className="btn btn-red" style={{ flex: 1 }} onClick={() => { setSel(null); ctx.toast("Sent on WhatsApp"); }}>Send on WhatsApp</button>
              <button className="btn" onClick={() => winback(sel)}>Redraft</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

/* =============================== AI VISION ============================== */
function Vision({ ctx }) {
  const [mods, setMods] = useState({ "Theft watch": true, "Occupancy": true, "Queue": true, "Portion check": false });
  return (
    <div>
      <H title="AI Vision" sub="Runs on your existing CCTV — no new hardware. ONVIF / RTSP."
        right={<button className="btn btn-ink" onClick={() => ctx.go("Admin")}>+ Connect camera</button>} />
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 440px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(210px,1fr))", gap: 12 }}>
            {CAMS.map((c) => (
              <div key={c.id} className="dcard" style={{ overflow: "hidden", padding: 0 }}>
                <div style={{ position: "relative", height: 118, background: "linear-gradient(160deg,#2E2A25,#1C1A17)", overflow: "hidden" }}>
                  {c.status === "online" && <div className="scanline" />}
                  <div className="fm" style={{ position: "absolute", top: 8, left: 10, fontSize: 10.5, color: "#B7B1A4" }}>{c.id} · 1080p</div>
                  <div style={{ position: "absolute", bottom: 8, left: 10 }}>
                    <Pill tone={c.status === "online" ? "ok" : "red"}>{c.status === "online" ? "● LIVE" : "offline"}</Pill>
                  </div>
                  {c.status === "offline" && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#6E6A5E", fontSize: 12 }}>No signal — check RTSP</div>}
                </div>
                <div style={{ padding: "10px 12px" }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{c.zone}</div>
                  <div style={{ fontSize: 11.5, color: "#8A8578", marginTop: 2 }}>{c.modules.join(" · ")}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card" style={{ marginTop: 14, padding: 14 }}>
            <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>Detection modules</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {Object.entries(mods).map(([m, on]) => (
                <button key={m} className="btn" style={{ display: "flex", justifyContent: "space-between", ...(on ? { borderColor: "var(--red)" } : {}) }}
                  onClick={() => { setMods({ ...mods, [m]: !on }); ctx.toast(`${m} ${!on ? "enabled" : "paused"}`); }}>
                  <span>{m}</span><Pill tone={on ? "red" : "mut"}>{on ? "ON" : "OFF"}</Pill>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="card" style={{ width: 340, flexShrink: 0, padding: 14 }}>
          <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Event feed <span className="live" style={{ display: "inline-block", width: 8, height: 8, borderRadius: 99, background: "var(--red)", marginLeft: 4 }} /></div>
          {VISION_EVENTS.map((e, i) => (
            <div key={i} style={{ display: "flex", gap: 10, padding: "9px 0", borderBottom: "1px solid var(--line)" }}>
              <span className="fm" style={{ fontSize: 11.5, color: "var(--mut)", flexShrink: 0 }}>{e.t}</span>
              <div style={{ fontSize: 12.5, lineHeight: 1.45 }}>
                <Pill tone={e.sev === "high" ? "red" : e.sev === "warn" ? "warn" : "mut"}>{e.cam}</Pill> {e.msg}
                {e.sev === "high" && <div><button className="btn" style={{ marginTop: 6, fontSize: 11.5 }} onClick={() => ctx.toast("Clip opened · shared with owner on WhatsApp")}>Review clip →</button></div>}
              </div>
            </div>
          ))}
          <div style={{ fontSize: 11.5, color: "var(--mut)", marginTop: 10 }}>Theft alerts saved ~₹18,600 in flagged voids this quarter.</div>
        </div>
      </div>
    </div>
  );
}

/* =============================== OVERVIEW =============================== */
function Overview({ ctx }) {
  const [plan, setPlan] = useState(null);
  const [busy, setBusy] = useState(false);
  const gen = () => {
    setBusy(true); setPlan(null);
    setTimeout(() => {
      setBusy(false);
      setPlan([
        ["Revenue", "Push Kulfi Falooda on tables today — 74% margin, dessert attach is 9% below your 4-week average."],
        ["Stock", "Paneer runs out ~Sat 19:00. Approve the draft PO before 15:00 for next-day delivery."],
        ["Guests", "3 high-value guests hit >60% churn risk. Win-back offers are drafted in Customers."],
        ["Staff", "Friday dinner ran 1 steward short last week (12 min avg wait). Add Lakshmi 18:00–23:00."],
        ["Watch", "1 unresolved theft flag from 19:42 at counter 2 — review the clip before closing."],
      ]);
    }, 1400);
  };
  return (
    <div>
      <H title="Good evening, Suraj" sub="Main Outlet · Koramangala — live" right={<Pill tone="ok">All systems online</Pill>} />
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <Stat label="Today's sales" value="₹58,420" sub="▲ 12% vs last Sat" tone="ok" />
        <Stat label="Orders" value="146" sub="Dine-in 61% · Delivery 28%" />
        <Stat label="Avg bill" value="₹612" sub="▲ ₹38 — upsell engine" tone="ok" />
        <Stat label="Forecast close (AI)" value="₹63,500" sub="92% confidence" />
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div className="dcard" style={{ flex: "1 1 440px", padding: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div className="fd" style={{ fontSize: 18, fontWeight: 700 }}>What should I do today?</div>
              <div style={{ fontSize: 12.5, color: "#B7B1A4", marginTop: 3 }}>Your AI manager reads sales, stock, staff and cameras — then hands you a plan.</div>
            </div>
            <button className="btn btn-red" onClick={gen}>{plan ? "Regenerate" : "Generate today's plan"}</button>
          </div>
          <div style={{ marginTop: 14 }}>
            {busy && <Think label="Reading yesterday's close, live covers, stock levels, vision events…" />}
            {plan && plan.map(([tag, txt], i) => (
              <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: i < plan.length - 1 ? "1px solid #3A362F" : "none" }}>
                <span className="fm" style={{ fontSize: 10.5, fontWeight: 700, color: "#E0A33E", letterSpacing: ".08em", textTransform: "uppercase", width: 64, flexShrink: 0, paddingTop: 2 }}>{tag}</span>
                <span style={{ fontSize: 13.5, lineHeight: 1.5 }}>{txt}</span>
              </div>
            ))}
            {!busy && !plan && <div style={{ fontSize: 13, color: "#8A8578", padding: "12px 0" }}>One tap. Five priorities. No dashboards to dig through.</div>}
          </div>
        </div>
        <div style={{ width: 320, flexShrink: 0, display: "grid", gap: 12 }}>
          <div className="dcard" style={{ padding: 16, display: "flex", gap: 14, alignItems: "center" }}>
            <Gauge v={81} />
            <div>
              <div className="fd" style={{ fontWeight: 700, fontSize: 14 }}>Business health</div>
              <div style={{ fontSize: 12, color: "#B7B1A4", marginTop: 3, lineHeight: 1.5 }}>Strong sales & repeat rate. Dragged by food cost (31%) and 1 open theft flag.</div>
            </div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div className="fd" style={{ fontWeight: 700, fontSize: 14 }}>This week + AI forecast</div>
              <span className="fm" style={{ fontSize: 11, color: "var(--mut)" }}>₹ / day</span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 2, marginTop: 10 }}>
              <Spark data={SALES7} w={170} h={44} />
              <Spark data={[SALES7[6], ...FCAST3]} w={72} h={44} dash="4 4" stroke="#C77E1F" />
            </div>
            <div style={{ fontSize: 11.5, color: "var(--mut)", marginTop: 6 }}>Dashed = next 3 days. Sunday spike expected (IPL final).</div>
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>Anomalies (AI)</div>
            {[["red", "Voids at counter 2 are 3.2× baseline this week."], ["warn", "Cold Coffee sales −41% — machine issue reported?"], ["mut", "Delivery orders shifting later: peak now 21:30."]].map(([t, m], i) => (
              <div key={i} style={{ display: "flex", gap: 8, fontSize: 12.5, padding: "6px 0", lineHeight: 1.45 }}>
                <span style={{ width: 8, height: 8, borderRadius: 99, marginTop: 5, flexShrink: 0, background: t === "red" ? "var(--red)" : t === "warn" ? "var(--warn)" : "var(--mut)" }} />{m}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================ REPORTS =============================== */
function Reports({ ctx }) {
  const [q, setQ] = useState("");
  const [ans, setAns] = useState(null);
  const [busy, setBusy] = useState(false);
  const ask = () => {
    if (!q.trim()) return;
    setBusy(true); setAns(null);
    setTimeout(() => { setBusy(false); setAns(`Butter Chicken led this week at ₹41,580 (99 plates), up 14% WoW. Weekends drive 47% of its volume, and it pairs with Garlic Naan on 68% of bills — a ₹499 combo would lift attach and protect the 63% margin. Terrace tables order it 2.1× more than Main Floor.`); }, 1300);
  };
  const top = [["Butter Chicken", 41580], ["Hyderabadi Biryani", 33150], ["Paneer Tikka", 25760], ["Paneer Lababdar", 19440], ["Garlic Naan", 14400]];
  const mx = top[0][1];
  const pay = [["UPI", 46], ["Card", 24], ["Cash", 18], ["Aggregators", 12]];
  return (
    <div>
      <H title="Reports & Analytics" sub="100+ templates · every report exports to Excel / PDF / Tally"
        right={<div style={{ display: "flex", gap: 8 }}><button className="btn" onClick={() => ctx.toast("Excel export ready")}>Excel</button><button className="btn" onClick={() => ctx.toast("Pushed to Tally")}>→ Tally</button></div>} />
      <div className="dcard" style={{ padding: 16, marginBottom: 16 }}>
        <div className="fd" style={{ fontWeight: 700, fontSize: 15 }}>Ask your data anything</div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <input className="inp" placeholder={'e.g. "How did Butter Chicken do this week?"'} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask()} style={{ background: "#1C1A17", color: "#F9F6EE", borderColor: "#3A362F" }} />
          <button className="btn btn-red" onClick={ask}>Ask</button>
        </div>
        <div style={{ marginTop: 10 }}>
          {busy && <Think label="Querying 46 tables in plain English…" />}
          {ans && <div style={{ fontSize: 13.5, lineHeight: 1.6 }}>{ans}</div>}
          {!busy && !ans && <div style={{ fontSize: 12, color: "#8A8578" }}>No SQL, no filters, no report-hunting. Just ask.</div>}
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
        <div className="card" style={{ flex: "1 1 320px", padding: 16 }}>
          <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Top items · this week</div>
          {top.map(([n, v]) => (
            <div key={n} style={{ marginBottom: 9 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}><span style={{ fontWeight: 600 }}>{n}</span><span className="fm">{inr(v)}</span></div>
              <div style={{ height: 7, background: "var(--line)", borderRadius: 9, marginTop: 3 }}><div style={{ width: `${(v / mx) * 100}%`, height: 7, background: "var(--red)", borderRadius: 9 }} /></div>
            </div>
          ))}
        </div>
        <div className="card" style={{ flex: "1 1 260px", padding: 16 }}>
          <div className="fd" style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Payment mix</div>
          {pay.map(([n, v]) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
              <span style={{ width: 86, fontSize: 12.5, fontWeight: 600 }}>{n}</span>
              <div style={{ flex: 1, height: 7, background: "var(--line)", borderRadius: 9 }}><div style={{ width: `${v}%`, height: 7, background: "var(--ink)", borderRadius: 9 }} /></div>
              <span className="fm" style={{ fontSize: 12 }}>{v}%</span>
            </div>
          ))}
          <div style={{ fontSize: 11.5, color: "var(--mut)", marginTop: 6 }}>GST report auto-files: CGST ₹7,240 · SGST ₹7,240 (MTD)</div>
        </div>
        <div className="card" style={{ flex: "1 1 300px", padding: 16 }}>
          <div className="fd" style={{ fontWeight: 700, fontSize: 14 }}>Covers by hour · today</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 90, marginTop: 12 }}>
            {HOURLY.map((v, i) => <div key={i} title={`${10 + i}:00`} style={{ flex: 1, height: `${(v / 31) * 100}%`, background: i === 11 ? "var(--red)" : "#D8D2C2", borderRadius: "4px 4px 0 0" }} />)}
          </div>
          <div className="fm" style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--mut)", marginTop: 4 }}><span>10:00</span><span>17:00</span><span>23:00</span></div>
          <div style={{ fontSize: 11.5, color: "var(--mut)", marginTop: 8 }}>Sales forecast for tomorrow: <b className="fm" style={{ color: "var(--ink)" }}>₹47,200</b> · staff 2 stewards for dinner.</div>
        </div>
      </div>
    </div>
  );
}

/* ================================= ADMIN ================================ */
function Admin({ ctx }) {
  const [tab, setTab] = useState("Integrations");
  const [ints, setInts] = useState({
    cam: { status: "idle", label: "ONVIF / RTSP cameras", desc: "Point ForgePOS at your existing CCTV. Auto-discovers ONVIF devices on the network.", field: "rtsp://192.168.1.64:554/stream1" },
    prn: { status: "connected", label: "Thermal printers · QZ Tray", desc: "80mm billing + KOT printers over USB or LAN. Auto-routes KOTs by station.", field: "EPSON TM-T82 (192.168.1.50)" },
    pg: { status: "idle", label: "Payment gateway · Razorpay", desc: "UPI, cards, wallets, payment links. Settlement report reconciles nightly.", field: "rzp_live_••••••••" },
    agg: { status: "connected", label: "Swiggy · Zomato · DotPe", desc: "Orders land in one queue, menus sync both ways, 86'd items go offline everywhere.", field: "2 of 3 connected" },
    wa: { status: "connected", label: "WhatsApp Business API", desc: "Receipts, campaigns, PO's to vendors, and AI ordering bot.", field: "+91 98450 xxxxx · verified" },
    tly: { status: "idle", label: "Tally / ERP", desc: "Daily sales, GST and inventory vouchers post automatically.", field: "Tally Prime 4.1" },
  });
  const test = (k) => {
    setInts((s) => ({ ...s, [k]: { ...s[k], status: "testing" } }));
    setTimeout(() => { setInts((s) => ({ ...s, [k]: { ...s[k], status: "connected" } })); ctx.toast(`${ints[k].label.split("·")[0].trim()} connected ✓`); }, 1200);
  };
  const perms = [["Billing", 1, 1, 1, 0], ["Refunds & voids", 1, 0, 0, 0], ["Discounts > 10%", 1, 0, 0, 0], ["Reports", 1, 1, 0, 0], ["Inventory", 1, 0, 1, 0], ["Admin & settings", 1, 0, 0, 0]];
  return (
    <div>
      <H title="Admin" sub="Roles, outlets, hardware and every connection in one place" />
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {["Integrations", "Staff & shifts", "Roles", "Outlets", "Audit log"].map((t) => (
          <button key={t} className="btn" style={tab === t ? { background: "var(--ink)", color: "#fff" } : {}} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === "Integrations" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(310px,1fr))", gap: 12 }}>
          {Object.entries(ints).map(([k, v]) => (
            <div key={k} className="card" style={{ padding: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div className="fd" style={{ fontWeight: 700, fontSize: 14 }}>{v.label}</div>
                <Pill tone={v.status === "connected" ? "ok" : v.status === "testing" ? "warn" : "mut"}>{v.status === "connected" ? "Connected" : v.status === "testing" ? "Testing…" : "Not set up"}</Pill>
              </div>
              <div style={{ fontSize: 12.5, color: "var(--mut)", margin: "7px 0 10px", lineHeight: 1.5 }}>{v.desc}</div>
              <input className="inp fm" style={{ fontSize: 12 }} defaultValue={v.field} />
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                {v.status === "connected" ? (
                  <>
                    <button className="btn" style={{ flex: 1 }} onClick={() => ctx.toast(k === "prn" ? "Test page printed" : "Connection healthy ✓")}>{k === "prn" ? "Test print" : "Test"}</button>
                    <button className="btn" onClick={() => setInts((s) => ({ ...s, [k]: { ...s[k], status: "idle" } }))}>Disconnect</button>
                  </>
                ) : (
                  <button className="btn btn-red" style={{ flex: 1 }} disabled={v.status === "testing"} onClick={() => test(k)}>{v.status === "testing" ? "Connecting…" : "Connect & test"}</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "Staff & shifts" && (
        <div className="card" style={{ overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr className="thead" style={{ textAlign: "left" }}>{["Name", "Role", "Shift today", "Status", ""].map((h) => <th key={h} style={{ padding: "11px 14px" }}>{h}</th>)}</tr></thead>
            <tbody>{STAFF.map((s) => (
              <tr key={s.name} className="row">
                <td style={{ padding: "10px 14px", fontWeight: 600 }}>{s.name}</td>
                <td style={{ padding: "10px 14px" }}><Pill tone="mut">{s.role}</Pill></td>
                <td className="fm" style={{ padding: "10px 14px" }}>{s.shift}</td>
                <td style={{ padding: "10px 14px" }}><Pill tone={s.status === "on" ? "ok" : "mut"}>{s.status === "on" ? "Clocked in" : "Off"}</Pill></td>
                <td style={{ padding: "10px 14px" }}><button className="btn" style={{ fontSize: 12 }} onClick={() => ctx.toast("Shift editor opened")}>Edit shift</button></td>
              </tr>))}</tbody>
          </table>
          <div style={{ padding: "12px 14px", fontSize: 12.5, color: "var(--mut)", borderTop: "1px solid var(--line)" }}>AI shift planner: Friday dinner needs +1 steward. <button className="btn" style={{ fontSize: 11.5, marginLeft: 6 }} onClick={() => ctx.toast("Lakshmi scheduled Fri 18:00–23:00")}>Apply suggestion</button></div>
        </div>
      )}

      {tab === "Roles" && (
        <div className="card" style={{ overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr className="thead" style={{ textAlign: "left" }}>{["Permission", "Owner", "Cashier", "Captain", "Steward"].map((h) => <th key={h} style={{ padding: "11px 14px" }}>{h}</th>)}</tr></thead>
            <tbody>{perms.map(([p, ...r]) => (
              <tr key={p} className="row">
                <td style={{ padding: "10px 14px", fontWeight: 600 }}>{p}</td>
                {r.map((v, i) => <td key={i} style={{ padding: "10px 14px" }}>{v ? <Pill tone="ok">✓</Pill> : <Pill tone="mut">—</Pill>}</td>)}
              </tr>))}</tbody>
          </table>
          <div style={{ padding: "12px 14px", fontSize: 12.5, color: "var(--mut)", borderTop: "1px solid var(--line)" }}>Every void, discount and drawer-open is logged against the logged-in PIN — see Audit log.</div>
        </div>
      )}

      {tab === "Outlets" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 12 }}>
          {[["Main Outlet · Koramangala", "Fine dine · 20 tables · 3 terminals", "ok", "₹58,420 today"], ["Indiranagar (opening Aug)", "QSR mode · self-order QR", "warn", "Setup 70% done"]].map(([n, d, t, s]) => (
            <div key={n} className="card" style={{ padding: 16 }}>
              <div className="fd" style={{ fontWeight: 700, fontSize: 14 }}>{n}</div>
              <div style={{ fontSize: 12.5, color: "var(--mut)", margin: "5px 0 8px" }}>{d}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Pill tone={t}>{t === "ok" ? "Live" : "Onboarding"}</Pill><span className="fm" style={{ fontSize: 12.5, fontWeight: 700 }}>{s}</span>
              </div>
            </div>
          ))}
          <button className="card" style={{ padding: 16, cursor: "pointer", border: "1.5px dashed var(--line)", background: "transparent", color: "var(--mut)", fontSize: 13, fontWeight: 600 }} onClick={() => ctx.toast("New outlet wizard — menu & settings clone from Main")}>+ Add outlet — one shared menu, per-outlet pricing</button>
        </div>
      )}

      {tab === "Audit log" && (
        <div className="card" style={{ padding: 16 }}>
          {AUDIT.map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: "1px solid var(--line)", fontSize: 12.5 }}>
              <span className="fm" style={{ color: "var(--mut)", flexShrink: 0 }}>{a.t}</span>
              <span style={{ fontWeight: 600, flexShrink: 0 }}>{a.who}</span>
              <span style={{ color: "#4a463d" }}>{a.what}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================================= SHELL ================================ */
const NAV = ["Overview", "Billing", "Tables", "Kitchen", "Inventory", "Customers", "AI Vision", "Reports", "Admin"];
const ICONS = { Overview: "◈", Billing: "₹", Tables: "▦", Kitchen: "♨", Inventory: "▤", Customers: "◔", "AI Vision": "◉", Reports: "▁▃▅", Admin: "⚙" };

export default function App() {
  const [page, setPage] = useState("Overview");
  const [toast, setToastMsg] = useState("");
  const [kots, setKots] = useState([
    { id: 214, table: "M2", status: "cooking", ts: Date.now() - 6 * 60000, items: [{ name: "Butter Chicken", qty: 1, station: "Wok" }, { name: "Garlic Naan", qty: 2, station: "Tandoor" }] },
    { id: 215, table: "P1", status: "new", ts: Date.now() - 2 * 60000, items: [{ name: "Hyderabadi Biryani", qty: 2, station: "Wok" }, { name: "Masala Chaas", qty: 2, station: "Bar" }] },
    { id: 216, table: "T3", status: "cooking", ts: Date.now() - 16 * 60000, items: [{ name: "Paneer Tikka", qty: 1, station: "Tandoor" }] },
  ]);
  const [tables, setTables] = useState(initialTables);
  const [held, setHeld] = useState([]);
  const nextId = useRef(217);
  const [clock, setClock] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(i); }, []);
  const tRef = useRef(null);
  const doToast = (m) => { setToastMsg(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToastMsg(""), 2600); };

  const ctx = {
    toast: doToast, go: setPage, tables, held, kots,
    setTableStatus: (id, status, amt) => setTables((t) => ({ ...t, [id]: { ...t[id], status, amt } })),
    pushKOT: ({ table, items }) => setKots((k) => [...k, { id: nextId.current++, table, items, status: "new", ts: Date.now() }]),
    kotStatus: (id, s) => setKots((k) => k.map((x) => (x.id === id ? { ...x, status: s } : x))),
    bumpKOT: (id) => setKots((k) => k.filter((x) => x.id !== id)),
    hold: (o) => setHeld((h) => [...h, o]),
    unhold: (id) => setHeld((h) => h.filter((x) => x.id !== id)),
  };

  const PAGES = { Overview, Billing, Tables, Kitchen, Inventory, Customers, "AI Vision": Vision, Reports, Admin };
  const Page = PAGES[page];

  return (
    <div className="fp" style={{ display: "flex", minHeight: "100vh" }}>
      <style>{CSS}</style>
      <aside style={{ width: 208, flexShrink: 0, background: "var(--ink)", padding: "18px 12px", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh" }}>
        <div style={{ padding: "0 8px 16px", borderBottom: "1px solid #33302A" }}>
          <div className="fd" style={{ color: "var(--bone)", fontWeight: 800, fontSize: 19, letterSpacing: "-0.01em" }}>Forge<span style={{ color: "var(--red)" }}>POS</span></div>
          <div className="fm" style={{ fontSize: 10, color: "#8A8578", marginTop: 3, letterSpacing: ".06em" }}>RESTAURANT OS · v2.4</div>
        </div>
        <nav style={{ marginTop: 12, display: "grid", gap: 2, flex: 1 }}>
          {NAV.map((n) => (
            <button key={n} className={`navbtn ${page === n ? "on" : ""}`} onClick={() => setPage(n)}>
              <span className="fm" style={{ fontSize: 12, width: 24 }}>{ICONS[n]}</span>{n}
              {n === "Kitchen" && kots.length > 0 && <span className="fm" style={{ marginLeft: "auto", fontSize: 10.5, background: page === n ? "#fff" : "var(--red)", color: page === n ? "var(--red)" : "#fff", borderRadius: 99, padding: "1px 7px", fontWeight: 700 }}>{kots.length}</span>}
            </button>
          ))}
        </nav>
        <div style={{ borderTop: "1px solid #33302A", paddingTop: 12, display: "flex", gap: 10, alignItems: "center", padding: "12px 8px 0" }}>
          <div className="fd" style={{ width: 34, height: 34, borderRadius: 10, background: "var(--red)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>SK</div>
          <div><div style={{ color: "var(--bone)", fontSize: 12.5, fontWeight: 600 }}>Suraj K.</div><div style={{ color: "#8A8578", fontSize: 11 }}>Owner · all outlets</div></div>
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ background: "var(--ink)", borderBottom: "1px solid #33302A", display: "flex", alignItems: "center", gap: 14, padding: "0 18px", height: 40 }}>
          <span className="pill" style={{ background: "#2A2723", color: "#5FB07C", flexShrink: 0 }}><span className="live" style={{ width: 7, height: 7, borderRadius: 99, background: "#5FB07C" }} />LIVE</span>
          <div className="tick fm" style={{ flex: 1, color: "#B7B1A4", fontSize: 11.5 }}>
            <div>TODAY ₹58,420 (▲12%) &nbsp;·&nbsp; 146 ORDERS &nbsp;·&nbsp; TABLE OCCUPANCY 65% &nbsp;·&nbsp; KOT AVG 11 MIN &nbsp;·&nbsp; AI VISION: 1 UNRESOLVED FLAG &nbsp;·&nbsp; PANEER LOW — 1.4 DAYS &nbsp;·&nbsp; 3 GUESTS AT CHURN RISK &nbsp;·&nbsp; FORECAST CLOSE ₹63,500 &nbsp;·&nbsp;</div>
          </div>
          <span className="fm" style={{ color: "var(--bone)", fontSize: 12, flexShrink: 0 }}>{clock.toLocaleTimeString("en-IN", { hour12: false })}</span>
        </div>
        <div style={{ padding: 20, flex: 1 }}>
          <Page ctx={ctx} />
        </div>
      </main>
      <Toast msg={toast} />
    </div>
  );
}
