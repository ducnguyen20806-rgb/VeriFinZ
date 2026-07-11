import React, { useState, useMemo } from "react";

/* =========================================================================
   VeriFinZ — Trợ lý tài chính AI
   Single-file React component. Drop into any React app as App.jsx.
   Styling is self-contained via the <style> tag below (no Tailwind needed).
   All data is mock / in-memory — replace with real API calls as needed.
   ========================================================================= */

const CATEGORY_COLOR = {
  "Ăn uống": "#C2453D",
  "Nhà ở": "#0E7C7B",
  "Di chuyển": "#3B6FA0",
  "Giải trí": "#E3A008",
  "Mua sắm": "#8C5FBF",
  "Thu nhập": "#1E8E5A",
  Khác: "#8B98A6",
};

const PERIOD_DATA = {
  week: { income: 3750000, expense: 3200000, label: "tuần này" },
  month: { income: 17500000, expense: 12800000, label: "tháng này" },
  year: { income: 205000000, expense: 148000000, label: "năm nay" },
};
const PERIOD_SCALE = { week: 0.25, month: 1, year: 11.5 };

const CATEGORY_BASE = [
  { name: "Ăn uống", amt: 4500000 },
  { name: "Nhà ở", amt: 3000000 },
  { name: "Di chuyển", amt: 1450000 },
  { name: "Giải trí", amt: 1800000 },
  { name: "Mua sắm", amt: 1450000 },
  { name: "Khác", amt: 600000 },
];

const INITIAL_TRANSACTIONS = [
  { id: 1, date: "2026-07-10", desc: "Lương tháng 7", cat: "Thu nhập", amt: 15000000, type: "income" },
  { id: 2, date: "2026-07-09", desc: "Tiền thuê nhà", cat: "Nhà ở", amt: 3000000, type: "expense" },
  { id: 3, date: "2026-07-08", desc: "Gà rán - Loship", cat: "Ăn uống", amt: 120000, type: "expense" },
  { id: 4, date: "2026-07-07", desc: "Trà sữa", cat: "Ăn uống", amt: 65000, type: "expense" },
  { id: 5, date: "2026-07-07", desc: "Gà rán - GrabFood", cat: "Ăn uống", amt: 115000, type: "expense" },
  { id: 6, date: "2026-07-06", desc: "Xăng xe", cat: "Di chuyển", amt: 180000, type: "expense" },
  { id: 7, date: "2026-07-05", desc: "Xem phim CGV", cat: "Giải trí", amt: 220000, type: "expense" },
  { id: 8, date: "2026-07-04", desc: "Áo thun Uniqlo", cat: "Mua sắm", amt: 450000, type: "expense" },
  { id: 9, date: "2026-07-03", desc: "Grab đi làm", cat: "Di chuyển", amt: 95000, type: "expense" },
  { id: 10, date: "2026-07-02", desc: "Netflix", cat: "Giải trí", amt: 180000, type: "expense" },
  { id: 11, date: "2026-07-01", desc: "Siêu thị Coopmart", cat: "Ăn uống", amt: 650000, type: "expense" },
  { id: 12, date: "2026-06-28", desc: "Freelance thiết kế", cat: "Thu nhập", amt: 2500000, type: "income" },
];

const INITIAL_GOALS = [
  { id: 1, name: "Mua xe máy", icon: "🛵", target: 45000000, saved: 12000000, months: 12 },
  { id: 2, name: "Du lịch Nhật Bản", icon: "🗼", target: 30000000, saved: 8000000, months: 8 },
  { id: 3, name: "Quỹ khẩn cấp", icon: "🛟", target: 60000000, saved: 25000000, months: 18 },
];

const NOTIFICATIONS = [
  { ico: "⚠️", bg: "var(--expense-tint)", title: "Vượt ngân sách \"Ăn uống\"", sub: "Đã dùng 92% ngân sách tháng này" },
  { ico: "📈", bg: "var(--gold-tint)", title: "Vàng SJC tăng 1.2%", sub: "Có thể ảnh hưởng đến kế hoạch tiết kiệm" },
  { ico: "🎯", bg: "var(--primary-tint)", title: "Gần đạt mục tiêu \"Du lịch Nhật Bản\"", sub: "Còn 73% để hoàn thành" },
  { ico: "💳", bg: "var(--expense-tint)", title: "Hóa đơn điện sắp đến hạn", sub: "Thanh toán trước 15/07" },
];

const MARKET_MOCK = [
  { name: "Giá vàng SJC", icon: "🪙", val: "82.4 tr/lượng", spark: [3, 5, 4, 6, 7, 6, 8], up: true },
  { name: "Tỷ giá USD/VND", icon: "💵", val: "26,150", spark: [5, 5, 4, 4, 5, 6, 6], up: true },
  { name: "VN-Index", icon: "📊", val: "1,342.6", spark: [6, 4, 5, 3, 4, 5, 4], up: false },
  { name: "Bitcoin", icon: "₿", val: "$112,400", spark: [4, 6, 5, 7, 6, 8, 9], up: true },
  { name: "Lãi suất tiết kiệm 12T", icon: "🏦", val: "5.2%/năm", spark: [5, 5, 5, 5, 4, 4, 4], up: false },
  { name: "Giá dầu Brent", icon: "🛢️", val: "$81.2/thùng", spark: [6, 5, 6, 7, 6, 5, 6], up: true },
];

const fmt = (n) => new Intl.NumberFormat("vi-VN").format(Math.round(n)) + " đ";
const fmtShort = (n) => {
  if (Math.abs(n) >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + " tr";
  if (Math.abs(n) >= 1000) return (n / 1000).toFixed(0) + " k";
  return String(n);
};

const TABS = [
  { key: "dashboard", label: "Tổng quan" },
  { key: "transactions", label: "Giao dịch" },
  { key: "ai", label: "AI Cố vấn" },
  { key: "market", label: "Thị trường" },
  { key: "goals", label: "Mục tiêu" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [period, setPeriod] = useState("month");
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [goals, setGoals] = useState(INITIAL_GOALS);
  const [notifOpen, setNotifOpen] = useState(false);
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [searchTx, setSearchTx] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterType, setFilterType] = useState("");
  const [form, setForm] = useState({ desc: "", cat: "Ăn uống", amt: "", type: "expense" });

  const showToast = (msg) => {
    setToastMsg(msg);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToastMsg(""), 2200);
  };

  const d = PERIOD_DATA[period];
  const balance = d.income - d.expense;
  const rate = (balance / d.income) * 100;
  const save = Math.max(balance, 0);
  const invest = Math.round(save * 0.35);
  const pureSave = save - invest;

  const categories = useMemo(() => {
    const scale = PERIOD_SCALE[period];
    return CATEGORY_BASE.map((c) => ({ ...c, amt: c.amt * scale }));
  }, [period]);
  const maxCat = Math.max(...categories.map((c) => c.amt));

  const catOptions = useMemo(() => [...new Set(transactions.map((t) => t.cat))], [transactions]);

  const filteredTx = useMemo(() => {
    const q = searchTx.trim().toLowerCase();
    return transactions
      .filter((t) => (!q || t.desc.toLowerCase().includes(q)))
      .filter((t) => (!filterCat || t.cat === filterCat))
      .filter((t) => (!filterType || t.type === filterType))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, searchTx, filterCat, filterType]);

  const addTransaction = () => {
    const amt = parseFloat(form.amt);
    if (!form.desc.trim() || !amt || amt <= 0) {
      showToast("Vui lòng nhập đầy đủ mô tả và số tiền.");
      return;
    }
    const newTx = {
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      desc: form.desc.trim(),
      cat: form.cat,
      amt,
      type: form.type,
    };
    setTransactions((prev) => [newTx, ...prev]);
    setForm({ desc: "", cat: "Ăn uống", amt: "", type: "expense" });
    setAddFormOpen(false);
    showToast("Đã thêm giao dịch.");
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    showToast("Đã xóa giao dịch.");
  };

  const addGoal = () => {
    const name = window.prompt("Tên mục tiêu (VD: Mua laptop):");
    if (!name) return;
    const target = parseFloat(window.prompt("Số tiền mục tiêu (VNĐ):", "20000000")) || 20000000;
    const months = parseFloat(window.prompt("Số tháng để đạt mục tiêu:", "12")) || 12;
    setGoals((prev) => [...prev, { id: Date.now(), name, icon: "🎯", target, saved: 0, months }]);
    showToast("Đã thêm mục tiêu mới.");
  };

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Style />
      <div className="app">
        <TopBar notifOpen={notifOpen} setNotifOpen={setNotifOpen} />
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />

        {activeTab === "dashboard" && (
          <Dashboard
            period={period}
            setPeriod={setPeriod}
            d={d}
            balance={balance}
            rate={rate}
            pureSave={pureSave}
            invest={invest}
            categories={categories}
            maxCat={maxCat}
          />
        )}

        {activeTab === "transactions" && (
          <Transactions
            filteredTx={filteredTx}
            catOptions={catOptions}
            searchTx={searchTx}
            setSearchTx={setSearchTx}
            filterCat={filterCat}
            setFilterCat={setFilterCat}
            filterType={filterType}
            setFilterType={setFilterType}
            addFormOpen={addFormOpen}
            setAddFormOpen={setAddFormOpen}
            form={form}
            setForm={setForm}
            addTransaction={addTransaction}
            deleteTransaction={deleteTransaction}
          />
        )}

        {activeTab === "ai" && <AIAdvisor rate={rate} balance={balance} showToast={showToast} />}
        {activeTab === "market" && <Market />}
        {activeTab === "goals" && <Goals goals={goals} addGoal={addGoal} />}
      </div>

      <div className={`toast ${toastMsg ? "show" : ""}`}>{toastMsg}</div>
    </div>
  );
}

/* ---------------- Sub-components ---------------- */

function TopBar({ notifOpen, setNotifOpen }) {
  return (
    <div className="topbar">
      <div className="brand">
        <div className="brand-mark">
          <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
            <path d="M3 17l5-5 4 4 8-9" />
            <path d="M14 7h6v6" />
          </svg>
        </div>
        <div className="brand-text">
          <span className="brand-name">VeriFinZ</span>
          <span className="brand-tag">Analyze Smarter · Spend Better · Invest Wiser</span>
        </div>
      </div>
      <div className="top-right">
        <div className="bell-wrap">
          <button className="bell-btn" onClick={() => setNotifOpen((v) => !v)}>
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
            <span className="bell-dot" />
          </button>
          {notifOpen && (
            <div className="notif-panel open">
              {NOTIFICATIONS.map((n, i) => (
                <div className="notif-item" key={i}>
                  <div className="notif-ico" style={{ background: n.bg }}>{n.ico}</div>
                  <div>
                    <div className="notif-title">{n.title}</div>
                    <div className="notif-sub">{n.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="avatar">MH</div>
      </div>
    </div>
  );
}

function Tabs({ activeTab, setActiveTab }) {
  return (
    <div className="tabs">
      {TABS.map((t) => (
        <button
          key={t.key}
          className={`tab ${activeTab === t.key ? "active" : ""}`}
          onClick={() => setActiveTab(t.key)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function FlowSvg({ income, spend, pureSave, invest }) {
  const total = income || 1;
  const spendH = (spend / total) * 130;
  const saveH = (pureSave / total) * 130;
  const investH = (invest / total) * 130;
  return (
    <svg className="flow-svg" viewBox="0 0 900 210" xmlns="http://www.w3.org/2000/svg">
      <text x="30" y="26" className="flow-label">THU NHẬP</text>
      <text x="30" y="48" className="flow-val">{fmt(income)}</text>

      <path className="flow-path dash-anim" d={`M110,35 C 260,35 260,${40 + spendH / 2} 430,${40 + spendH / 2}`} stroke="var(--expense)" strokeWidth="3" opacity="0.55" />
      <path className="flow-path dash-anim" d={`M110,35 C 260,35 260,${180 - saveH / 2} 430,${180 - saveH / 2}`} stroke="var(--primary)" strokeWidth="3" opacity="0.55" />
      <path className="flow-path dash-anim" d={`M110,35 C 260,35 260,${210 - investH / 2} 430,${210 - investH / 2}`} stroke="var(--gold)" strokeWidth="3" opacity="0.55" />

      <rect x="440" y="40" width="14" height={Math.max(spendH, 6)} rx="4" fill="var(--expense)" />
      <text x="465" y={40 + spendH / 2 + 4} className="flow-label" fill="var(--expense)">CHI TIÊU</text>
      <text x="465" y={40 + spendH / 2 + 20} className="flow-val">{fmt(spend)}</text>

      <rect x="440" y={180 - saveH} width="14" height={Math.max(saveH, 6)} rx="4" fill="var(--primary)" />
      <text x="465" y={180 - saveH / 2 + 4} className="flow-label" fill="var(--primary)">TIẾT KIỆM</text>
      <text x="465" y={180 - saveH / 2 + 20} className="flow-val">{fmt(pureSave)}</text>

      <rect x="440" y={210 - investH} width="14" height={Math.max(investH, 6)} rx="4" fill="var(--gold)" />
      <text x="465" y={210 - investH / 2 + 4} className="flow-label" fill="#8A6300">ĐẦU TƯ</text>
      <text x="465" y={210 - investH / 2 + 20} className="flow-val">{fmt(invest)}</text>

      <circle cx="110" cy="35" r="6" fill="var(--ink)" />
    </svg>
  );
}

function Dashboard({ period, setPeriod, d, balance, rate, pureSave, invest, categories, maxCat }) {
  const kpis = [
    { label: "Tổng thu nhập", val: fmt(d.income), badge: "+8%", up: true },
    { label: "Tổng chi tiêu", val: fmt(d.expense), badge: "+4%", up: false },
    { label: "Số dư", val: fmt(balance), badge: balance >= 0 ? "Dương" : "Âm", up: balance >= 0 },
    { label: "Tỷ lệ tiết kiệm", val: rate.toFixed(1) + "%", badge: rate >= 20 ? "Tốt" : "Cần cải thiện", up: rate >= 20 },
  ];

  return (
    <div className="view active">
      <div className="card hero">
        <div className="hero-top">
          <div>
            <h1 className="hero-title">Dòng tiền của bạn, một cái nhìn</h1>
            <p className="hero-desc">Thu nhập chảy vào rồi chia thành ba dòng: chi tiêu, tiết kiệm và đầu tư. AI theo dõi tỉ lệ này mỗi tháng.</p>
          </div>
          <div className="period-switch">
            {["week", "month", "year"].map((p) => (
              <button key={p} className={period === p ? "active" : ""} onClick={() => setPeriod(p)}>
                {p === "week" ? "Tuần" : p === "month" ? "Tháng" : "Năm"}
              </button>
            ))}
          </div>
        </div>
        <div className="flow-wrap">
          <FlowSvg income={d.income} spend={d.expense} pureSave={pureSave} invest={invest} />
        </div>
      </div>

      <div className="grid-4">
        {kpis.map((k, i) => (
          <div className="card kpi" key={i}>
            <div className="kpi-top">
              <span className="kpi-label">{k.label}</span>
              <span className={`kpi-badge ${k.up ? "badge-up" : "badge-down"}`}>{k.badge}</span>
            </div>
            <div className="kpi-val">{k.val}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card" style={{ padding: 20 }}>
          <p className="section-label">Chi tiêu theo danh mục</p>
          {categories.map((c, i) => (
            <div className="cat-row" key={i}>
              <span className="cat-dot" style={{ background: CATEGORY_COLOR[c.name] }} />
              <span className="cat-name">{c.name}</span>
              <div className="cat-bar-bg">
                <div
                  className="cat-bar-fill"
                  style={{ width: `${(c.amt / maxCat) * 100}%`, background: CATEGORY_COLOR[c.name] }}
                />
              </div>
              <span className="cat-amt">{fmtShort(c.amt)}</span>
            </div>
          ))}
        </div>
        <div className="card" style={{ padding: 20 }}>
          <p className="section-label">Báo cáo nhanh</p>
          <div style={{ fontSize: 13, color: "var(--ink-soft)", lineHeight: 1.9 }}>
            <div>• Chi tiêu {d.label} chiếm <b>{((d.expense / d.income) * 100).toFixed(0)}%</b> thu nhập.</div>
            <div>• Danh mục chi nhiều nhất: <b>Ăn uống</b>.</div>
            <div>• Tỷ lệ tiết kiệm hiện tại: <b>{rate.toFixed(1)}%</b> {rate >= 20 ? "— trên mức khuyến nghị 20%." : "— dưới mức khuyến nghị 20%."}</div>
            <div>• Dự báo nếu giữ nhịp độ này: tiết kiệm được khoảng <b>{fmt(balance * 12)}</b>/năm.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Transactions({
  filteredTx, catOptions, searchTx, setSearchTx, filterCat, setFilterCat,
  filterType, setFilterType, addFormOpen, setAddFormOpen, form, setForm,
  addTransaction, deleteTransaction,
}) {
  return (
    <div className="view active">
      <div className="toolbar">
        <input
          className="input"
          style={{ flex: 1, minWidth: 160 }}
          placeholder="Tìm giao dịch…"
          value={searchTx}
          onChange={(e) => setSearchTx(e.target.value)}
        />
        <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {catOptions.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">Tất cả loại</option>
          <option value="income">Thu nhập</option>
          <option value="expense">Chi tiêu</option>
        </select>
        <button className="btn btn-primary" onClick={() => setAddFormOpen((v) => !v)}>+ Thêm giao dịch</button>
      </div>

      {addFormOpen && (
        <div className="card add-form open">
          <div className="form-grid">
            <div className="form-field">
              <label>Mô tả</label>
              <input className="input" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="VD: Cà phê" />
            </div>
            <div className="form-field">
              <label>Danh mục</label>
              <select value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })}>
                {["Ăn uống", "Nhà ở", "Di chuyển", "Giải trí", "Mua sắm", "Thu nhập", "Khác"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Số tiền (VNĐ)</label>
              <input className="input" type="number" value={form.amt} onChange={(e) => setForm({ ...form, amt: e.target.value })} placeholder="0" />
            </div>
            <div className="form-field">
              <label>Loại</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="expense">Chi tiêu</option>
                <option value="income">Thu nhập</option>
              </select>
            </div>
            <button className="btn btn-primary" onClick={addTransaction}>Lưu</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: "6px 0 10px" }}>
        <table>
          <thead>
            <tr><th>Ngày</th><th>Mô tả</th><th>Danh mục</th><th style={{ textAlign: "right" }}>Số tiền</th><th></th></tr>
          </thead>
          <tbody>
            {filteredTx.map((t) => (
              <tr key={t.id}>
                <td style={{ color: "var(--ink-faint)", whiteSpace: "nowrap" }}>{t.date.split("-").reverse().join("/")}</td>
                <td>{t.desc}</td>
                <td>
                  <span className="pill" style={{ background: CATEGORY_COLOR[t.cat] + "22", color: CATEGORY_COLOR[t.cat] }}>
                    {t.cat}
                  </span>
                </td>
                <td style={{ textAlign: "right" }} className={t.type === "income" ? "amt-in" : "amt-out"}>
                  {t.type === "income" ? "+" : "−"} {fmt(t.amt)}
                </td>
                <td>
                  <div className="row-actions">
                    <button className="icon-btn" title="Xóa" onClick={() => deleteTransaction(t.id)}>
                      <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredTx.length === 0 && <div className="empty-hint">Không tìm thấy giao dịch nào.</div>}
      </div>
    </div>
  );
}

function AIAdvisor({ rate, balance, showToast }) {
  const [refreshKey, setRefreshKey] = useState(0);
  return (
    <div className="view active">
      <div className="grid-2">
        <div className="card">
          <div className="ai-header">
            <div className="ai-avatar">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                <circle cx="12" cy="12" r="5" />
              </svg>
            </div>
            <div>
              <div className="ai-name">AI Expense Analyzer</div>
              <div className="ai-sub">Phát hiện chi tiêu bất thường</div>
            </div>
          </div>
          <div className="ai-body" key={refreshKey}>
            <div className="flag-item">
              <div className="flag-ico">🍔</div>
              <div>
                <div className="flag-title">Chi tiêu đồ ăn nhanh tăng bất thường</div>
                <div className="flag-detail">
                  Bạn đã chi <b>{fmt(300000)}</b> cho đồ ăn nhanh trong 3 ngày gần đây — tăng khoảng <b>45%</b> so với tuần trước.
                  AI khuyến nghị giảm xuống dưới <b>{fmt(200000)}</b>/tuần.
                </div>
              </div>
            </div>
            <div className="flag-item" style={{ background: "var(--gold-tint)" }}>
              <div className="flag-ico">🎬</div>
              <div>
                <div className="flag-title">Giải trí chiếm tỉ trọng cao</div>
                <div className="flag-detail">
                  Danh mục "Giải trí" chiếm <b>14%</b> tổng chi tiêu tháng này, cao hơn mức trung bình <b>9%</b> của người dùng cùng nhóm tuổi.
                </div>
              </div>
            </div>
            <button
              className="btn btn-ghost"
              style={{ marginTop: 4 }}
              onClick={() => {
                setRefreshKey((k) => k + 1);
                showToast("AI đã phân tích lại dữ liệu chi tiêu.");
              }}
            >
              ↻ Phân tích lại
            </button>
          </div>
        </div>

        <div className="card">
          <div className="ai-header">
            <div className="ai-avatar">
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                <path d="M12 2l3 6 6 .9-4.5 4.3 1 6.3L12 16.8 6.5 19.5l1-6.3L3 8.9 9 8z" />
              </svg>
            </div>
            <div>
              <div className="ai-name">AI Financial Advisor</div>
              <div className="ai-sub">Lời khuyên cá nhân hóa theo dòng tiền</div>
            </div>
          </div>
          <div className="ai-body">
            <div className="advice-box">
              Nếu duy trì mức chi tiêu hiện tại, bạn chỉ tiết kiệm được khoảng <b>{rate.toFixed(0)}%</b> thu nhập mỗi tháng.
              Hãy giảm khoảng <b>20%</b> chi phí ăn uống và giải trí để nâng tỷ lệ tiết kiệm lên mức khuyến nghị <b>20%</b>.
              Với đà này, mục tiêu "Mua xe máy" của bạn có thể chậm hơn dự kiến khoảng <b>2 tháng</b>.
            </div>
            <div className="stat-strip">
              <div className="stat-mini"><span className="n">{rate.toFixed(1)}%</span><span className="l">Tỷ lệ tiết kiệm</span></div>
              <div className="stat-mini"><span className="n">20%</span><span className="l">Mức khuyến nghị</span></div>
              <div className="stat-mini"><span className="n">{fmt(balance)}</span><span className="l">Có thể tiết kiệm/tháng</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Market() {
  return (
    <div className="view active">
      <p className="market-note">* Dữ liệu minh họa cho mục đích trình bày, không phải giá thị trường thời gian thực.</p>
      <div className="grid-3">
        {MARKET_MOCK.map((m, i) => (
          <div className="card mkt-card" key={i}>
            <div className="mkt-top"><span className="mkt-name">{m.name}</span><span className="mkt-icon">{m.icon}</span></div>
            <div className="mkt-val">{m.val}</div>
            <div className="spark">
              {m.spark.map((v, j) => (
                <div key={j} style={{ height: v * 3, background: m.up ? "var(--income)" : "var(--expense)", opacity: 0.35 + v * 0.06 }} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginTop: 16, padding: "18px 20px" }}>
        <p className="section-label">Nhận định của AI</p>
        <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "var(--ink)", margin: 0 }}>
          Giá vàng tăng 1.2% trong tuần qua có thể là thời điểm tốt để tái cân bằng danh mục tiết kiệm — nếu bạn đang giữ quỹ khẩn cấp bằng tiền mặt,
          AI khuyến nghị theo dõi thêm 1–2 tuần trước khi chuyển đổi.
        </p>
      </div>
    </div>
  );
}

function Goals({ goals, addGoal }) {
  return (
    <div className="view active">
      <div className="toolbar" style={{ justifyContent: "space-between" }}>
        <p className="section-label" style={{ margin: 0 }}>Mục tiêu tài chính của bạn</p>
        <button className="btn btn-primary" onClick={addGoal}>+ Thêm mục tiêu</button>
      </div>
      {goals.map((g) => {
        const pct = Math.min(100, (g.saved / g.target) * 100);
        const remaining = g.target - g.saved;
        const perMonth = Math.max(remaining / g.months, 0);
        return (
          <div className="card goal-card" key={g.id}>
            <div className="goal-top">
              <div className="goal-name"><span className="goal-icon">{g.icon}</span> {g.name}</div>
              <div className="goal-deadline">Còn {g.months} tháng</div>
            </div>
            <div className="progress-bg"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
            <div className="goal-foot">
              <span><b>{fmt(g.saved)}</b> / {fmt(g.target)} ({pct.toFixed(0)}%)</span>
              <span>Cần tiết kiệm <b>{fmt(perMonth)}</b>/tháng</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Style() {
  return (
    <style>{`
      :root{
        --bg:#EEF2F6; --surface:#FFFFFF; --ink:#0F2438; --ink-soft:#5A6B7B; --ink-faint:#8B98A6;
        --line:#DCE4EC; --primary:#0E7C7B; --primary-dark:#0A5F5E; --primary-tint:#E1F1EF;
        --gold:#E3A008; --gold-tint:#FBF0D9; --income:#1E8E5A; --income-tint:#E4F4EC;
        --expense:#C2453D; --expense-tint:#FBEAE8; --radius:14px;
        --shadow: 0 1px 2px rgba(15,36,56,0.04), 0 8px 24px rgba(15,36,56,0.06);
        --font-display:'Space Grotesk', sans-serif; --font-body:'Inter', sans-serif;
      }
      *{box-sizing:border-box;}
      body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--font-body);}
      h1,h2,h3,.num{font-family:var(--font-display);}
      button{font-family:inherit;cursor:pointer;}
      .app{max-width:1180px;margin:0 auto;padding:0 24px 80px;}
      .topbar{display:flex;align-items:center;justify-content:space-between;padding:22px 0 18px;}
      .brand{display:flex;align-items:center;gap:10px;}
      .brand-mark{width:34px;height:34px;border-radius:9px;background:linear-gradient(135deg,var(--primary),var(--primary-dark));display:flex;align-items:center;justify-content:center;flex-shrink:0;}
      .brand-mark svg{width:18px;height:18px;}
      .brand-text{display:flex;flex-direction:column;line-height:1.1;}
      .brand-name{font-family:var(--font-display);font-weight:700;font-size:19px;letter-spacing:-0.01em;}
      .brand-tag{font-size:11px;color:var(--ink-faint);letter-spacing:.03em;}
      .top-right{display:flex;align-items:center;gap:14px;}
      .bell-wrap{position:relative;}
      .bell-btn{width:38px;height:38px;border-radius:10px;border:1px solid var(--line);background:var(--surface);display:flex;align-items:center;justify-content:center;position:relative;}
      .bell-btn svg{width:17px;height:17px;stroke:var(--ink-soft);}
      .bell-dot{position:absolute;top:7px;right:7px;width:8px;height:8px;border-radius:50%;background:var(--expense);border:2px solid var(--surface);}
      .notif-panel{position:absolute;right:0;top:46px;width:320px;background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);padding:8px;z-index:40;}
      .notif-item{display:flex;gap:10px;padding:10px;border-radius:10px;}
      .notif-item:hover{background:var(--bg);}
      .notif-ico{width:28px;height:28px;border-radius:8px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:13px;}
      .notif-title{font-size:13px;font-weight:600;}
      .notif-sub{font-size:12px;color:var(--ink-faint);margin-top:1px;}
      .avatar{width:38px;height:38px;border-radius:10px;background:var(--gold-tint);color:#8A6300;display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:700;font-size:14px;border:1px solid var(--line);}
      .tabs{display:flex;gap:4px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:4px;margin-bottom:26px;overflow-x:auto;}
      .tab{padding:9px 16px;border:none;background:transparent;border-radius:9px;font-size:13.5px;font-weight:600;color:var(--ink-soft);white-space:nowrap;transition:.15s;}
      .tab.active{background:var(--ink);color:#fff;}
      .tab:not(.active):hover{background:var(--bg);}
      .view.active{animation:fade .3s ease;}
      @keyframes fade{from{opacity:0;transform:translateY(4px);}to{opacity:1;transform:none;}}
      .card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);box-shadow:var(--shadow);}
      .section-label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-faint);margin:0 0 10px;}
      .hero{padding:26px 26px 20px;margin-bottom:20px;}
      .hero-top{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:18px;}
      .hero-title{font-size:20px;font-weight:600;margin:0 0 4px;}
      .hero-desc{font-size:13px;color:var(--ink-soft);margin:0;max-width:440px;}
      .period-switch{display:flex;background:var(--bg);border-radius:9px;padding:3px;gap:2px;}
      .period-switch button{padding:6px 12px;border:none;background:transparent;border-radius:7px;font-size:12.5px;font-weight:600;color:var(--ink-soft);}
      .period-switch button.active{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,0.06);}
      .flow-wrap{width:100%;overflow-x:auto;}
      .flow-svg{width:100%;height:auto;display:block;}
      .flow-label{font-family:var(--font-body);font-size:11.5px;fill:var(--ink-faint);font-weight:600;}
      .flow-val{font-family:var(--font-display);font-size:15px;fill:var(--ink);font-weight:700;}
      .flow-path{fill:none;stroke-linecap:round;}
      .dash-anim{stroke-dasharray:6 8;animation:dashmove 1.6s linear infinite;}
      @keyframes dashmove{to{stroke-dashoffset:-28;}}
      .grid-4{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px;}
      .kpi{padding:18px;}
      .kpi-top{display:flex;justify-content:space-between;align-items:flex-start;}
      .kpi-label{font-size:12.5px;color:var(--ink-soft);font-weight:600;}
      .kpi-badge{font-size:11px;font-weight:700;padding:2px 7px;border-radius:20px;}
      .badge-up{background:var(--income-tint);color:var(--income);}
      .badge-down{background:var(--expense-tint);color:var(--expense);}
      .kpi-val{font-size:24px;font-weight:700;margin-top:8px;}
      .grid-2{display:grid;grid-template-columns:1.3fr 1fr;gap:16px;}
      @media (max-width:860px){.grid-2{grid-template-columns:1fr;} .grid-4{grid-template-columns:repeat(2,1fr);}}
      .cat-row{display:flex;align-items:center;gap:12px;padding:9px 0;}
      .cat-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;}
      .cat-name{font-size:13px;font-weight:600;width:110px;flex-shrink:0;}
      .cat-bar-bg{flex:1;height:8px;background:var(--bg);border-radius:20px;overflow:hidden;}
      .cat-bar-fill{height:100%;border-radius:20px;}
      .cat-amt{font-size:12.5px;color:var(--ink-soft);width:92px;text-align:right;flex-shrink:0;}
      .toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;align-items:center;}
      .input, select{font-family:inherit;font-size:13px;padding:9px 12px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--ink);}
      .btn{border:none;border-radius:9px;padding:9px 16px;font-size:13px;font-weight:600;}
      .btn-primary{background:var(--ink);color:#fff;}
      .btn-primary:hover{background:#000;}
      .btn-ghost{background:var(--surface);border:1px solid var(--line);color:var(--ink-soft);}
      .btn-ghost:hover{background:var(--bg);}
      table{width:100%;border-collapse:collapse;font-size:13px;}
      thead th{text-align:left;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-faint);padding:0 14px 10px;font-weight:700;}
      tbody td{padding:12px 14px;border-top:1px solid var(--line);}
      tbody tr:hover{background:var(--bg);}
      .pill{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:20px;}
      .amt-in{color:var(--income);font-weight:700;}
      .amt-out{color:var(--expense);font-weight:700;}
      .row-actions{display:flex;gap:6px;justify-content:flex-end;}
      .icon-btn{width:26px;height:26px;border:1px solid var(--line);background:var(--surface);border-radius:7px;display:flex;align-items:center;justify-content:center;}
      .icon-btn svg{width:13px;height:13px;stroke:var(--ink-soft);}
      .icon-btn:hover{background:var(--bg);}
      .add-form{padding:16px;margin-bottom:16px;}
      .form-grid{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr auto;gap:10px;align-items:end;}
      .form-field label{display:block;font-size:11.5px;font-weight:600;color:var(--ink-soft);margin-bottom:5px;}
      @media (max-width:860px){.form-grid{grid-template-columns:1fr 1fr;}}
      .ai-header{display:flex;align-items:center;gap:10px;padding:20px 22px 0;}
      .ai-avatar{width:34px;height:34px;border-radius:9px;background:linear-gradient(135deg,var(--primary),var(--gold));display:flex;align-items:center;justify-content:center;flex-shrink:0;}
      .ai-avatar svg{width:17px;height:17px;stroke:#fff;}
      .ai-name{font-weight:700;font-size:14px;}
      .ai-sub{font-size:11.5px;color:var(--ink-faint);}
      .ai-body{padding:16px 22px 22px;}
      .flag-item{display:flex;gap:12px;padding:13px;border-radius:11px;background:var(--expense-tint);margin-bottom:10px;}
      .flag-ico{width:30px;height:30px;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:15px;}
      .flag-title{font-size:13.5px;font-weight:700;}
      .flag-detail{font-size:12.5px;color:var(--ink-soft);margin-top:2px;line-height:1.5;}
      .advice-box{background:var(--primary-tint);border-radius:12px;padding:16px;font-size:13.5px;line-height:1.65;color:var(--ink);}
      .advice-box b{color:var(--primary-dark);}
      .stat-strip{display:flex;gap:20px;margin-top:14px;flex-wrap:wrap;}
      .stat-mini{display:flex;flex-direction:column;}
      .stat-mini .n{font-size:18px;font-weight:700;font-family:var(--font-display);}
      .stat-mini .l{font-size:11.5px;color:var(--ink-faint);}
      .market-note{font-size:12px;color:var(--ink-faint);margin:0 0 16px;}
      .grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;}
      @media (max-width:860px){.grid-3{grid-template-columns:1fr 1fr;}}
      .mkt-card{padding:16px;}
      .mkt-top{display:flex;justify-content:space-between;align-items:center;}
      .mkt-name{font-size:12.5px;font-weight:700;color:var(--ink-soft);}
      .mkt-icon{font-size:16px;}
      .mkt-val{font-size:20px;font-weight:700;margin-top:8px;}
      .spark{display:flex;align-items:flex-end;gap:2px;height:26px;margin-top:8px;}
      .spark div{flex:1;border-radius:2px;}
      .goal-card{padding:18px;margin-bottom:14px;}
      .goal-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;}
      .goal-name{font-weight:700;font-size:15px;display:flex;align-items:center;gap:8px;}
      .goal-icon{width:32px;height:32px;border-radius:9px;background:var(--gold-tint);display:flex;align-items:center;justify-content:center;font-size:15px;}
      .goal-deadline{font-size:12px;color:var(--ink-faint);}
      .progress-bg{height:9px;background:var(--bg);border-radius:20px;overflow:hidden;margin:10px 0 8px;}
      .progress-fill{height:100%;background:linear-gradient(90deg,var(--gold),var(--primary));border-radius:20px;}
      .goal-foot{display:flex;justify-content:space-between;font-size:12.5px;color:var(--ink-soft);}
      .goal-foot b{color:var(--ink);}
      .empty-hint{font-size:12px;color:var(--ink-faint);text-align:center;padding:20px;}
      .toast{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;padding:11px 20px;border-radius:10px;font-size:13px;font-weight:600;box-shadow:var(--shadow);opacity:0;pointer-events:none;transition:.25s;z-index:60;}
      .toast.show{opacity:1;transform:translateX(-50%) translateY(-6px);}
    `}</style>
  );
}
