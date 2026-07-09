import React, { useState } from "react";
import {
  Landmark, Wallet, Clock, CheckCircle2, FileText, ShieldCheck,
  LayoutList, ClipboardList, BarChart3, Search, ArrowLeft, Plus,
  X, AlertTriangle, ChevronDown, User,
} from "lucide-react";

const palette = {
  paper: "#EFF2EA",
  card: "#FBFAF6",
  ink: "#1B231F",
  inkSoft: "#5B6459",
  pine: "#16352C",
  route: "#2F6B4F",
  gold: "#C68A3D",
  brick: "#B14B3D",
  line: "#D8DCCF",
};
const fontDisplay = "'Iowan Old Style','Palatino Linotype', Georgia, serif";
const fontBody = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const fontMono = "ui-monospace, 'SF Mono', Consolas, monospace";

const STAFF = ["Samir", "Seema", "Punit", "Kushagra"];
const ROLES = ["Admin", "Relationship Manager", "Support", "Read-only"];
const NAV_BY_ROLE = {
  Admin: ["queue", "bankpolicies", "tasks", "commissions", "analytics"],
  "Relationship Manager": ["queue", "tasks", "analytics"],
  Support: ["queue", "tasks"],
  "Read-only": ["queue", "bankpolicies", "tasks", "commissions", "analytics"],
};
const NAV_ITEMS = [
  { key: "queue", label: "Queue", icon: LayoutList },
  { key: "bankpolicies", label: "Bank policies", icon: Landmark },
  { key: "tasks", label: "Tasks", icon: ClipboardList },
  { key: "commissions", label: "Commissions", icon: Wallet },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
];

function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function isOverdue(dateStr, done) {
  if (done) return false;
  return new Date(dateStr) < new Date(new Date().toDateString());
}
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
function formatINR(n) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}
function daysSince(dateStr) {
  return Math.max(1, Math.floor((new Date() - new Date(dateStr)) / 86400000) + 1);
}

const BANK_POLICIES_SEED = [
  { id: "union", name: "Union Bank of India", ratePct: 7.1, minIncome: 500000, minTicket: 1000000, maxTicket: 20000000, categories: ["good"], docs: "Standard KYC + ITR", active: true, updatedBy: "Samir", updatedAt: addDays(-14) },
  { id: "sbi", name: "State Bank of India", ratePct: 7.3, minIncome: 500000, minTicket: 1000000, maxTicket: 25000000, categories: ["good"], docs: "Standard KYC + ITR", active: true, updatedBy: "Samir", updatedAt: addDays(-14) },
  { id: "aadhar", name: "Aadhar Home Finance", ratePct: 8.4, minIncome: 500000, minTicket: 500000, maxTicket: 7000000, categories: ["good", "bad"], docs: "KYC + last 6 months bank statements", active: true, updatedBy: "Samir", updatedAt: addDays(-9) },
  { id: "om", name: "Om Finance", ratePct: 9.1, minIncome: 500000, minTicket: 500000, maxTicket: 5000000, categories: ["bad", "worst"], docs: "KYC + bank statements + loan closure letter", active: true, updatedBy: "Punit", updatedAt: addDays(-3) },
];

const CUSTOMERS_SEED = [
  {
    id: "c1", name: "Ravi Kumar", phone: "9811100011", city: "Gurgaon", income: "₹8,00,000 – ₹15,00,000",
    loanAmount: 3800000, loanType: "Balance transfer", assignedTo: "Punit", createdAt: addDays(-4),
    category: "pending", categoryOverridden: false,
    docs: { itr: "pending", bank: "pending", loan: "pending", kyc: "verified" },
    matches: [], outreach: null, disbursed: false,
  },
  {
    id: "c2", name: "Sunita Sharma", phone: "9822200022", city: "Ghaziabad", income: "₹15,00,000 – ₹25,00,000",
    loanAmount: 5200000, loanType: "Balance transfer", assignedTo: "Samir", createdAt: addDays(-7),
    category: "good", categoryOverridden: false,
    docs: { itr: "verified", bank: "verified", loan: "verified", kyc: "verified" },
    matches: [{ bankId: "union", rank: 1 }, { bankId: "sbi", rank: 2 }], outreach: null, disbursed: false,
  },
  {
    id: "c3", name: "Anil Verma", phone: "9833300033", city: "Gurgaon", income: "₹8,00,000 – ₹15,00,000",
    loanAmount: 2600000, loanType: "Loan consolidation", assignedTo: "Samir", createdAt: addDays(-12),
    category: "bad", categoryOverridden: false,
    docs: { itr: "verified", bank: "verified", loan: "verified", kyc: "verified" },
    matches: [{ bankId: "aadhar", rank: 1 }],
    outreach: { bankId: "aadhar", sentDate: addDays(-6), status: "awaiting" }, disbursed: false,
  },
  {
    id: "c4", name: "Priya Nair", phone: "9844400044", city: "Noida", income: "₹15,00,000 – ₹25,00,000",
    loanAmount: 4100000, loanType: "Balance transfer", assignedTo: "Seema", createdAt: addDays(-15),
    category: "good", categoryOverridden: false,
    docs: { itr: "verified", bank: "verified", loan: "verified", kyc: "verified" },
    matches: [{ bankId: "sbi", rank: 1 }],
    outreach: { bankId: "sbi", sentDate: addDays(-9), status: "moredocs" }, disbursed: false,
  },
  {
    id: "c5", name: "Mohit Chawla", phone: "9855500055", city: "Delhi", income: "₹5,00,000 – ₹8,00,000",
    loanAmount: 1800000, loanType: "Loan consolidation", assignedTo: "Samir", createdAt: addDays(-11),
    category: "worst", categoryOverridden: true, overrideReason: "Bank statement shows 2 bounces not reflected in self-report",
    docs: { itr: "verified", bank: "verified", loan: "rejected", kyc: "verified" }, rejectReason: { loan: "Statement is for wrong account number" },
    matches: [{ bankId: "om", rank: 1 }],
    outreach: { bankId: "om", sentDate: addDays(-16), status: "rejected" }, disbursed: false,
  },
  {
    id: "c6", name: "Deepa Iyer", phone: "9866600066", city: "Gurgaon", income: "₹15,00,000 – ₹25,00,000",
    loanAmount: 4200000, loanType: "Balance transfer", assignedTo: "Samir", createdAt: addDays(-28),
    category: "good", categoryOverridden: false,
    docs: { itr: "verified", bank: "verified", loan: "verified", kyc: "verified" },
    matches: [{ bankId: "union", rank: 1 }],
    outreach: { bankId: "union", sentDate: addDays(-22), status: "approved" }, disbursed: true,
  },
];

const TASKS_SEED = [
  { id: "t1", title: "Chase Aadhar Home Finance for a response", customerId: "c3", assignee: "Samir", dueDate: addDays(2), done: false },
  { id: "t2", title: "Verify Ravi's bank statement upload", customerId: "c1", assignee: "Punit", dueDate: addDays(-1), done: false },
  { id: "t3", title: "Follow up on Priya's additional document", customerId: "c4", assignee: "Seema", dueDate: addDays(1), done: false },
  { id: "t4", title: "Send trademark checklist to Seema", customerId: null, assignee: "Seema", dueDate: addDays(5), done: false },
  { id: "t5", title: "Re-run matching for Mohit after rejection", customerId: "c5", assignee: "Samir", dueDate: addDays(0), done: false },
];

const COMPANY_COMMISSION_PCT = 0.9;

const COMMISSIONS_SEED = [
  { id: "m1", customerId: "c6", bankId: "union", loanAmount: 4200000, ratePct: 0.9, payoutType: "Upfront", status: "Expected" },
];

const FUNNEL = [
  { stage: "Ad clicks", count: 1240 },
  { stage: "Leads", count: 312 },
  { stage: "Docs complete", count: 189 },
  { stage: "Categorised", count: 176 },
  { stage: "Matched", count: 158 },
  { stage: "Sent to bank", count: 142 },
  { stage: "Disbursed", count: 21 },
];

function Pill({ text, tone = "neutral" }) {
  const tones = {
    good: { bg: "#E4EFE8", fg: palette.route },
    bad: { bg: "#F6ECDD", fg: palette.gold },
    worst: { bg: "#F5E4E1", fg: palette.brick },
    pending: { bg: palette.paper, fg: palette.inkSoft },
    neutral: { bg: palette.paper, fg: palette.inkSoft },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <span className="px-2 py-0.5 rounded-full inline-block whitespace-nowrap" style={{ background: t.bg, color: t.fg, fontFamily: fontBody, fontSize: 11, fontWeight: 600 }}>
      {text}
    </span>
  );
}

function PrimaryButton({ children, onClick, disabled, small }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-transform hover:scale-105 ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"}`}
      style={{ background: palette.pine, color: "#fff", fontFamily: fontBody, opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>
      {children}
    </button>
  );
}
function OutlineButton({ children, onClick, tone = palette.inkSoft, small }) {
  return (
    <button onClick={onClick}
      className={`rounded-lg font-medium ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"}`}
      style={{ border: `1px solid ${tone}`, color: tone, fontFamily: fontBody, background: "transparent" }}>
      {children}
    </button>
  );
}

function Card({ children, style }) {
  return (
    <div className="rounded-xl p-4" style={{ background: palette.card, border: `1px solid ${palette.line}`, ...style }}>
      {children}
    </div>
  );
}

function TopBar({ role, setRole }) {
  return (
    <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${palette.line}` }}>
      <div className="flex items-center gap-3">
        <span style={{ fontFamily: fontDisplay, color: palette.pine, fontWeight: 700, fontSize: 20 }}>HL Drive</span>
        <span className="px-2 py-1 rounded-full" style={{ background: palette.paper, color: palette.inkSoft, fontFamily: fontBody, fontSize: 10 }}>Ops Console · Prototype</span>
      </div>
      <div className="flex items-center gap-2">
        <User size={14} color={palette.inkSoft} />
        <span style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }}>Viewing as</span>
        <div className="relative">
          <select value={role} onChange={(e) => setRole(e.target.value)}
            className="rounded-lg pl-3 pr-7 py-1.5 text-xs outline-none appearance-none"
            style={{ border: `1px solid ${palette.line}`, background: palette.card, color: palette.ink, fontFamily: fontBody }}>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
          <ChevronDown size={13} color={palette.inkSoft} className="absolute pointer-events-none" style={{ right: 8, top: 7 }} />
        </div>
      </div>
    </div>
  );
}

function Sidebar({ section, setSection, role }) {
  const visible = NAV_BY_ROLE[role];
  return (
    <div className="flex flex-col gap-1 p-3" style={{ width: 190, borderRight: `1px solid ${palette.line}` }}>
      {NAV_ITEMS.filter((n) => visible.includes(n.key)).map((n) => {
        const Icon = n.icon;
        const active = section === n.key;
        return (
          <button key={n.key} onClick={() => setSection(n.key)}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left"
            style={{ background: active ? palette.pine : "transparent", color: active ? "#fff" : palette.ink, fontFamily: fontBody, fontSize: 13, fontWeight: active ? 600 : 500 }}>
            <Icon size={15} color={active ? "#fff" : palette.inkSoft} />
            {n.label}
          </button>
        );
      })}
    </div>
  );
}

function KpiCard({ label, value }) {
  return (
    <Card>
      <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>{label}</div>
      <div className="mt-1" style={{ fontFamily: fontDisplay, color: palette.pine, fontSize: 24 }}>{value}</div>
    </Card>
  );
}

function QueueScreen({ customers, onOpen }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const filtered = customers.filter((c) => {
    const matchesQ = !q || c.name.toLowerCase().includes(q.toLowerCase()) || c.phone.includes(q);
    const matchesCat = cat === "All" || c.category === cat.toLowerCase();
    return matchesQ && matchesCat;
  });
  const stats = {
    total: customers.length,
    awaitingCat: customers.filter((c) => c.category === "pending").length,
    inOutreach: customers.filter((c) => c.outreach && c.outreach.status === "awaiting").length,
    disbursed: customers.filter((c) => c.disbursed).length,
  };
  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4" style={{ fontFamily: fontDisplay, color: palette.pine }}>Lead &amp; application queue</h2>
      <div className="grid grid-cols-4 gap-3 mb-5">
        <KpiCard label="Total applications" value={stats.total} />
        <KpiCard label="Awaiting categorisation" value={stats.awaitingCat} />
        <KpiCard label="In outreach" value={stats.inOutreach} />
        <KpiCard label="Disbursed" value={stats.disbursed} />
      </div>
      <div className="flex gap-3 mb-3">
        <div className="flex items-center gap-2 rounded-lg px-3 py-2 flex-1" style={{ border: `1px solid ${palette.line}`, background: palette.card }}>
          <Search size={14} color={palette.inkSoft} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or phone"
            className="flex-1 outline-none bg-transparent text-sm" style={{ fontFamily: fontBody, color: palette.ink }} />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg px-3 py-2 text-sm outline-none"
          style={{ border: `1px solid ${palette.line}`, background: palette.card, color: palette.ink, fontFamily: fontBody }}>
          {["All", "Good", "Bad", "Worst", "Pending"].map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>
      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${palette.line}` }}>
        <table className="w-full text-sm" style={{ fontFamily: fontBody }}>
          <thead>
            <tr style={{ background: palette.paper }}>
              {["Name", "City", "Category", "Loan amount", "Status", "Assigned to"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5" style={{ color: palette.inkSoft, fontSize: 11, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} onClick={() => onOpen(c.id)} className="cursor-pointer" style={{ borderTop: `1px solid ${palette.line}`, background: palette.card }}>
                <td className="px-4 py-3" style={{ color: palette.ink, fontWeight: 500 }}>{c.name}</td>
                <td className="px-4 py-3" style={{ color: palette.inkSoft }}>{c.city}</td>
                <td className="px-4 py-3"><Pill text={c.category} tone={c.category} /></td>
                <td className="px-4 py-3" style={{ color: palette.ink, fontFamily: fontMono, fontSize: 12 }}>{formatINR(c.loanAmount)}</td>
                <td className="px-4 py-3"><StatusPill customer={c} /></td>
                <td className="px-4 py-3" style={{ color: palette.inkSoft }}>{c.assignedTo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusPill({ customer }) {
  if (customer.disbursed) return <Pill text="Disbursed" tone="good" />;
  if (customer.outreach) {
    const s = customer.outreach.status;
    if (s === "awaiting") return <Pill text="Awaiting bank" tone="pending" />;
    if (s === "moredocs") return <Pill text="Needs docs" tone="bad" />;
    if (s === "rejected") return <Pill text="Rejected — rematch" tone="worst" />;
    if (s === "approved") return <Pill text="Approved" tone="good" />;
  }
  if (customer.matches.length > 0) return <Pill text="Matched" tone="neutral" />;
  return <Pill text="In review" tone="pending" />;
}

function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 mb-5" style={{ borderBottom: `1px solid ${palette.line}` }}>
      {tabs.map((t) => (
        <button key={t} onClick={() => onChange(t)} className="px-3 py-2 text-sm" style={{
          fontFamily: fontBody, color: active === t ? palette.pine : palette.inkSoft, fontWeight: active === t ? 700 : 500,
          borderBottom: active === t ? `2px solid ${palette.route}` : "2px solid transparent",
        }}>{t}</button>
      ))}
    </div>
  );
}

function CustomerDetail({ customer, bankPolicies, onUpdate, onBack, onAddCommission }) {
  const [tab, setTab] = useState("Overview");
  const bankName = (id) => bankPolicies.find((b) => b.id === id)?.name || id;

  return (
    <div className="p-6">
      <button onClick={onBack} className="flex items-center gap-1.5 mb-4" style={{ color: palette.inkSoft, fontFamily: fontBody, fontSize: 12 }}>
        <ArrowLeft size={14} /> Back to queue
      </button>
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-2xl" style={{ fontFamily: fontDisplay, color: palette.pine }}>{customer.name}</h2>
        <Pill text={customer.category} tone={customer.category} />
      </div>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>{customer.phone} · {customer.city}</p>

      <div className="mt-6">
        <Tabs tabs={["Overview", "Documents", "Category", "Outreach"]} active={tab} onChange={setTab} />
      </div>

      {tab === "Overview" && (
        <div className="grid grid-cols-2 gap-4 max-w-xl">
          <InfoRow label="Income band" value={customer.income} />
          <InfoRow label="Loan amount" value={formatINR(customer.loanAmount)} />
          <InfoRow label="Loan type" value={customer.loanType} />
          <InfoRow label="Applied on" value={formatDate(customer.createdAt)} />
          <label className="block">
            <span className="text-xs font-medium block mb-1.5" style={{ fontFamily: fontBody, color: palette.ink }}>Assigned to</span>
            <select value={customer.assignedTo} onChange={(e) => onUpdate({ assignedTo: e.target.value })}
              className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${palette.line}`, background: palette.card, color: palette.ink, fontFamily: fontBody }}>
              {STAFF.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>
      )}

      {tab === "Documents" && (
        <div className="space-y-3 max-w-md">
          {Object.entries(customer.docs).map(([key, status]) => (
            <Card key={key}>
              <div className="flex items-center justify-between">
                <div>
                  <div style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, fontWeight: 600 }}>{docLabel(key)}</div>
                  {status === "rejected" && customer.rejectReason?.[key] && (
                    <div style={{ fontFamily: fontBody, color: palette.brick, fontSize: 11 }} className="mt-0.5">{customer.rejectReason[key]}</div>
                  )}
                </div>
                <Pill text={status} tone={status === "verified" ? "good" : status === "rejected" ? "worst" : "pending"} />
              </div>
              {status === "pending" && (
                <div className="flex gap-2 mt-3">
                  <OutlineButton small tone={palette.route} onClick={() => onUpdate({ docs: { ...customer.docs, [key]: "verified" } })}>Approve</OutlineButton>
                  <OutlineButton small tone={palette.brick} onClick={() => onUpdate({
                    docs: { ...customer.docs, [key]: "rejected" },
                    rejectReason: { ...(customer.rejectReason || {}), [key]: "Document unclear — requested re-upload" },
                  })}>Reject</OutlineButton>
                </div>
              )}
              {status === "rejected" && (
                <div className="mt-3">
                  <OutlineButton small onClick={() => onUpdate({ docs: { ...customer.docs, [key]: "pending" } })}>Reset to pending</OutlineButton>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "Category" && (
        <CategoryTab customer={customer} onUpdate={onUpdate} />
      )}

      {tab === "Outreach" && (
        <OutreachTab customer={customer} bankPolicies={bankPolicies} bankName={bankName} onUpdate={onUpdate} onAddCommission={onAddCommission} />
      )}
    </div>
  );
}

function docLabel(key) {
  return { itr: "Income Tax Returns", bank: "Bank statements", loan: "Existing loan statement", kyc: "KYC — PAN & Aadhaar" }[key] || key;
}
function InfoRow({ label, value }) {
  return (
    <div>
      <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>{label}</div>
      <div style={{ fontFamily: fontBody, color: palette.ink, fontSize: 14, fontWeight: 500 }} className="mt-0.5">{value}</div>
    </div>
  );
}

function CategoryTab({ customer, onUpdate }) {
  const [draftCat, setDraftCat] = useState(customer.category);
  const [reason, setReason] = useState("");
  const factors = {
    good: ["No EMI bounces in last 12 months", "Turnover trend: stable", "Self-reported EMI matches bank statement"],
    bad: ["1–2 EMI bounces in last 12 months", "Turnover trend: declining", "Minor mismatch vs self-reported EMI"],
    worst: ["3+ EMI bounces in last 12 months", "Turnover trend: declining sharply", "Self-reported EMI does not match bank statement"],
    pending: ["Awaiting complete document set — cannot score confidently yet"],
  }[customer.category] || [];

  return (
    <div className="max-w-md">
      <Card>
        <div className="flex items-center justify-between mb-2">
          <span style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, fontWeight: 600 }}>System category</span>
          <Pill text={customer.category} tone={customer.category} />
        </div>
        <ul className="space-y-1 mt-2">
          {factors.map((f) => (
            <li key={f} style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }}>• {f}</li>
          ))}
        </ul>
        {customer.categoryOverridden && (
          <div className="mt-3 pt-3" style={{ borderTop: `1px dashed ${palette.line}` }}>
            <div style={{ fontFamily: fontBody, color: palette.gold, fontSize: 11, fontWeight: 600 }}>Manually overridden</div>
            <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }} className="mt-1">{customer.overrideReason}</div>
          </div>
        )}
      </Card>

      <div className="mt-5">
        <label className="block mb-3">
          <span className="text-xs font-medium block mb-1.5" style={{ fontFamily: fontBody, color: palette.ink }}>Override category</span>
          <select value={draftCat} onChange={(e) => setDraftCat(e.target.value)} className="w-full rounded-lg px-3 py-2 text-sm outline-none"
            style={{ border: `1px solid ${palette.line}`, background: palette.card, color: palette.ink, fontFamily: fontBody }}>
            {["good", "bad", "worst"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="block mb-3">
          <span className="text-xs font-medium block mb-1.5" style={{ fontFamily: fontBody, color: palette.ink }}>Reason (required)</span>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why are you overriding the system category?"
            className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${palette.line}`, background: palette.card, color: palette.ink, fontFamily: fontBody }} />
        </label>
        <PrimaryButton disabled={!reason.trim() || draftCat === customer.category}
          onClick={() => { onUpdate({ category: draftCat, categoryOverridden: true, overrideReason: reason }); setReason(""); }}>
          Save override
        </PrimaryButton>
      </div>
    </div>
  );
}

function OutreachTab({ customer, bankPolicies, bankName, onUpdate, onAddCommission }) {
  const [disbAmount, setDisbAmount] = useState(String(customer.loanAmount));
  const [payoutType, setPayoutType] = useState("Upfront");

  if (customer.disbursed) {
    return (
      <Card style={{ maxWidth: 420 }}>
        <div className="flex items-center gap-2 mb-1">
          <CheckCircle2 size={16} color={palette.route} />
          <span style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, fontWeight: 600 }}>Disbursed via {bankName(customer.outreach.bankId)}</span>
        </div>
        <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }}>Commission has been logged. See the Commissions section.</p>
      </Card>
    );
  }

  if (!customer.outreach) {
    if (customer.matches.length === 0) {
      return <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>No matched banks yet — categorisation or matching hasn't run for this customer.</p>;
    }
    return (
      <div className="space-y-3 max-w-md">
        <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>Choose a bank to send this file to. Sending is exclusive — it stops the other matches for now.</p>
        {customer.matches.map((m) => {
          const bank = bankPolicies.find((b) => b.id === m.bankId);
          if (!bank) return null;
          return (
            <Card key={m.bankId}>
              <div className="flex justify-between items-center">
                <div>
                  <div style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, fontWeight: 600 }}>{bank.name}</div>
                  <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>Rank {m.rank} · {bank.ratePct}%</div>
                </div>
                <PrimaryButton small onClick={() => onUpdate({ outreach: { bankId: bank.id, sentDate: addDays(0), status: "awaiting" } })}>
                  Send file
                </PrimaryButton>
              </div>
            </Card>
          );
        })}
      </div>
    );
  }

  const { status, bankId, sentDate } = customer.outreach;
  const bank = bankPolicies.find((b) => b.id === bankId);

  if (status === "awaiting") {
    return (
      <Card style={{ maxWidth: 420 }}>
        <div className="flex items-center gap-3 mb-4">
          <Clock size={18} color={palette.route} />
          <div>
            <div style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, fontWeight: 600 }}>Day {daysSince(sentDate)} of 15–30</div>
            <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>Sent to {bank?.name} on {formatDate(sentDate)}</div>
          </div>
        </div>
        <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 10.5 }} className="mb-2 uppercase tracking-wide">Log the bank's reply</div>
        <div className="flex gap-2">
          <OutlineButton small tone={palette.route} onClick={() => onUpdate({ outreach: { ...customer.outreach, status: "approved" } })}>Approved</OutlineButton>
          <OutlineButton small tone={palette.gold} onClick={() => onUpdate({ outreach: { ...customer.outreach, status: "moredocs" } })}>Needs docs</OutlineButton>
          <OutlineButton small tone={palette.brick} onClick={() => onUpdate({ outreach: { ...customer.outreach, status: "rejected" } })}>Rejected</OutlineButton>
        </div>
      </Card>
    );
  }

  if (status === "moredocs") {
    return (
      <Card style={{ maxWidth: 420 }}>
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle size={16} color={palette.gold} />
          <span style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, fontWeight: 600 }}>{bank?.name} asked for more documents</span>
        </div>
        <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }} className="mb-3">Once the customer resubmits, mark this resent to resume the SLA clock.</p>
        <OutlineButton small onClick={() => onUpdate({ outreach: { ...customer.outreach, status: "awaiting", sentDate: addDays(0) } })}>Mark resubmitted</OutlineButton>
      </Card>
    );
  }

  if (status === "rejected") {
    return (
      <Card style={{ maxWidth: 420 }}>
        <div className="flex items-center gap-2 mb-2">
          <X size={16} color={palette.brick} />
          <span style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, fontWeight: 600 }}>{bank?.name} couldn't proceed</span>
        </div>
        <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }} className="mb-3">Clear this outreach to re-match against remaining eligible banks.</p>
        <OutlineButton small onClick={() => onUpdate({ outreach: null })}>Clear &amp; re-match</OutlineButton>
      </Card>
    );
  }

  // approved, not yet disbursed
  return (
    <Card style={{ maxWidth: 420 }}>
      <div className="flex items-center gap-2 mb-3">
        <CheckCircle2 size={16} color={palette.route} />
        <span style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, fontWeight: 600 }}>Approved by {bank?.name}</span>
      </div>
      <label className="block mb-3">
        <span className="text-xs font-medium block mb-1.5" style={{ fontFamily: fontBody, color: palette.ink }}>Disbursed amount</span>
        <input value={disbAmount} onChange={(e) => setDisbAmount(e.target.value.replace(/\D/g, ""))}
          className="w-full rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontMono }} />
      </label>
      <label className="block mb-4">
        <span className="text-xs font-medium block mb-1.5" style={{ fontFamily: fontBody, color: palette.ink }}>Payout type</span>
        <div className="flex gap-4">
          {["Upfront", "Trail"].map((t) => (
            <label key={t} className="flex items-center gap-1.5" style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13 }}>
              <input type="radio" checked={payoutType === t} onChange={() => setPayoutType(t)} /> {t}
            </label>
          ))}
        </div>
      </label>
      <PrimaryButton onClick={() => {
        onAddCommission({ bankId: bank.id, loanAmount: Number(disbAmount), ratePct: COMPANY_COMMISSION_PCT, payoutType });
        onUpdate({ disbursed: true });
      }}>
        Confirm disbursal
      </PrimaryButton>
    </Card>
  );
}

function BankPoliciesScreen({ bankPolicies, setBankPolicies }) {
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState({ name: "", ratePct: "", minIncome: "500000", minTicket: "", maxTicket: "", categories: [], docs: "", active: true });

  function save() {
    if (!draft.name.trim() || !draft.ratePct) return;
    setBankPolicies((prev) => [...prev, {
      id: draft.name.toLowerCase().replace(/\s+/g, "-"),
      name: draft.name, ratePct: Number(draft.ratePct), minIncome: Number(draft.minIncome),
      minTicket: Number(draft.minTicket) || 0, maxTicket: Number(draft.maxTicket) || 0,
      categories: draft.categories, docs: draft.docs, active: true, updatedBy: "You", updatedAt: addDays(0),
    }]);
    setDraft({ name: "", ratePct: "", minIncome: "500000", minTicket: "", maxTicket: "", categories: [], docs: "", active: true });
    setShowForm(false);
  }
  function toggleActive(id) {
    setBankPolicies((prev) => prev.map((b) => b.id === id ? { ...b, active: !b.active, updatedAt: addDays(0), updatedBy: "You" } : b));
  }
  function toggleCat(cat) {
    setDraft((d) => ({ ...d, categories: d.categories.includes(cat) ? d.categories.filter((c) => c !== cat) : [...d.categories, cat] }));
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl" style={{ fontFamily: fontDisplay, color: palette.pine }}>Bank policies</h2>
        <PrimaryButton small onClick={() => setShowForm((s) => !s)}><Plus size={13} /> Add bank</PrimaryButton>
      </div>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }} className="mb-4">
        No bank has an API integration yet — this table is the source of truth the matching engine reads from.
      </p>

      {showForm && (
        <Card style={{ maxWidth: 480, marginBottom: 20 }}>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Bank name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="rounded-lg px-3 py-2 text-sm outline-none col-span-2" style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontBody }} />
            <input placeholder="Rate %" value={draft.ratePct} onChange={(e) => setDraft({ ...draft, ratePct: e.target.value.replace(/[^0-9.]/g, "") })}
              className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontMono }} />
            <input placeholder="Min income" value={draft.minIncome} onChange={(e) => setDraft({ ...draft, minIncome: e.target.value.replace(/\D/g, "") })}
              className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontMono }} />
            <input placeholder="Min ticket" value={draft.minTicket} onChange={(e) => setDraft({ ...draft, minTicket: e.target.value.replace(/\D/g, "") })}
              className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontMono }} />
            <input placeholder="Max ticket" value={draft.maxTicket} onChange={(e) => setDraft({ ...draft, maxTicket: e.target.value.replace(/\D/g, "") })}
              className="rounded-lg px-3 py-2 text-sm outline-none" style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontMono }} />
            <input placeholder="Docs required" value={draft.docs} onChange={(e) => setDraft({ ...draft, docs: e.target.value })}
              className="rounded-lg px-3 py-2 text-sm outline-none col-span-2" style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontBody }} />
          </div>
          <div className="flex gap-4 mt-3">
            {["good", "bad", "worst"].map((c) => (
              <label key={c} className="flex items-center gap-1.5" style={{ fontFamily: fontBody, color: palette.ink, fontSize: 12 }}>
                <input type="checkbox" checked={draft.categories.includes(c)} onChange={() => toggleCat(c)} /> {c}
              </label>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <PrimaryButton small onClick={save}>Save bank</PrimaryButton>
            <OutlineButton small onClick={() => setShowForm(false)}>Cancel</OutlineButton>
          </div>
        </Card>
      )}

      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${palette.line}` }}>
        <table className="w-full text-sm" style={{ fontFamily: fontBody }}>
          <thead>
            <tr style={{ background: palette.paper }}>
              {["Bank", "Rate", "Ticket range", "Accepts", "Docs required", "Updated", "Active"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5" style={{ color: palette.inkSoft, fontSize: 11, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bankPolicies.map((b) => (
              <tr key={b.id} style={{ borderTop: `1px solid ${palette.line}`, background: palette.card, opacity: b.active ? 1 : 0.5 }}>
                <td className="px-4 py-3" style={{ color: palette.ink, fontWeight: 500 }}>{b.name}</td>
                <td className="px-4 py-3" style={{ color: palette.route, fontFamily: fontMono }}>{b.ratePct}%</td>
                <td className="px-4 py-3" style={{ color: palette.inkSoft, fontSize: 12 }}>{formatINR(b.minTicket)} – {formatINR(b.maxTicket)}</td>
                <td className="px-4 py-3">{b.categories.map((c) => <span key={c} className="mr-1"><Pill text={c} tone={c} /></span>)}</td>
                <td className="px-4 py-3" style={{ color: palette.inkSoft, fontSize: 12 }}>{b.docs}</td>
                <td className="px-4 py-3" style={{ color: palette.inkSoft, fontSize: 11 }}>{b.updatedBy}, {formatDate(b.updatedAt)}</td>
                <td className="px-4 py-3">
                  <OutlineButton small tone={b.active ? palette.brick : palette.route} onClick={() => toggleActive(b.id)}>
                    {b.active ? "Deactivate" : "Activate"}
                  </OutlineButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TasksScreen({ tasks, setTasks, customers }) {
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState({ title: "", customerId: "", assignee: STAFF[0], dueDate: addDays(3) });
  const customerName = (id) => customers.find((c) => c.id === id)?.name;

  function add() {
    if (!draft.title.trim()) return;
    setTasks((prev) => [...prev, { id: "t" + Date.now(), title: draft.title, customerId: draft.customerId || null, assignee: draft.assignee, dueDate: draft.dueDate, done: false }]);
    setDraft({ title: "", customerId: "", assignee: STAFF[0], dueDate: addDays(3) });
    setShowForm(false);
  }
  function toggle(id) {
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, done: !t.done } : t));
  }
  const sorted = [...tasks].sort((a, b) => a.done - b.done || new Date(a.dueDate) - new Date(b.dueDate));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl" style={{ fontFamily: fontDisplay, color: palette.pine }}>Tasks &amp; follow-ups</h2>
        <PrimaryButton small onClick={() => setShowForm((s) => !s)}><Plus size={13} /> Add task</PrimaryButton>
      </div>

      {showForm && (
        <Card style={{ maxWidth: 480, marginBottom: 20 }}>
          <input placeholder="Task" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className="w-full rounded-lg px-3 py-2 text-sm outline-none mb-3" style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontBody }} />
          <div className="grid grid-cols-3 gap-3">
            <select value={draft.customerId} onChange={(e) => setDraft({ ...draft, customerId: e.target.value })} className="rounded-lg px-3 py-2 text-xs outline-none"
              style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontBody }}>
              <option value="">— general —</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={draft.assignee} onChange={(e) => setDraft({ ...draft, assignee: e.target.value })} className="rounded-lg px-3 py-2 text-xs outline-none"
              style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontBody }}>
              {STAFF.map((s) => <option key={s}>{s}</option>)}
            </select>
            <input type="date" value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} className="rounded-lg px-3 py-2 text-xs outline-none"
              style={{ border: `1px solid ${palette.line}`, background: palette.paper, color: palette.ink, fontFamily: fontBody }} />
          </div>
          <div className="flex gap-2 mt-4">
            <PrimaryButton small onClick={add}>Save task</PrimaryButton>
            <OutlineButton small onClick={() => setShowForm(false)}>Cancel</OutlineButton>
          </div>
        </Card>
      )}

      <div className="space-y-2 max-w-2xl">
        {sorted.map((t) => {
          const overdue = isOverdue(t.dueDate, t.done);
          return (
            <div key={t.id} className="flex items-center gap-3 rounded-xl px-4 py-3" style={{ background: palette.card, border: `1px solid ${overdue ? palette.brick : palette.line}`, opacity: t.done ? 0.5 : 1 }}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
              <div className="flex-1">
                <div style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13, textDecoration: t.done ? "line-through" : "none" }}>{t.title}</div>
                <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }} className="mt-0.5">
                  {t.customerId ? customerName(t.customerId) + " · " : ""}{t.assignee}
                </div>
              </div>
              <span style={{ fontFamily: fontBody, color: overdue ? palette.brick : palette.inkSoft, fontSize: 11, fontWeight: overdue ? 700 : 500 }}>
                {overdue ? "Overdue · " : ""}{formatDate(t.dueDate)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CommissionsScreen({ commissions, customers, bankPolicies }) {
  const customerName = (id) => customers.find((c) => c.id === id)?.name || "—";
  const bankName = (id) => bankPolicies.find((b) => b.id === id)?.name || id;
  const total = commissions.reduce((s, c) => s + c.loanAmount * (c.ratePct / 100), 0);
  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4" style={{ fontFamily: fontDisplay, color: palette.pine }}>Commissions</h2>
      <div className="grid grid-cols-3 gap-3 mb-5">
        <KpiCard label="Disbursed loans" value={commissions.length} />
        <KpiCard label="Expected commission" value={formatINR(total)} />
        <KpiCard label="Avg rate" value={(commissions.reduce((s, c) => s + c.ratePct, 0) / (commissions.length || 1)).toFixed(2) + "%"} />
      </div>
      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${palette.line}` }}>
        <table className="w-full text-sm" style={{ fontFamily: fontBody }}>
          <thead>
            <tr style={{ background: palette.paper }}>
              {["Customer", "Bank", "Loan amount", "Rate", "Commission", "Payout", "Status"].map((h) => (
                <th key={h} className="text-left px-4 py-2.5" style={{ color: palette.inkSoft, fontSize: 11, fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {commissions.map((c) => (
              <tr key={c.id} style={{ borderTop: `1px solid ${palette.line}`, background: palette.card }}>
                <td className="px-4 py-3" style={{ color: palette.ink, fontWeight: 500 }}>{customerName(c.customerId)}</td>
                <td className="px-4 py-3" style={{ color: palette.inkSoft }}>{bankName(c.bankId)}</td>
                <td className="px-4 py-3" style={{ color: palette.ink, fontFamily: fontMono, fontSize: 12 }}>{formatINR(c.loanAmount)}</td>
                <td className="px-4 py-3" style={{ color: palette.inkSoft, fontFamily: fontMono, fontSize: 12 }}>{c.ratePct.toFixed(2)}%</td>
                <td className="px-4 py-3" style={{ color: palette.route, fontFamily: fontMono, fontWeight: 700, fontSize: 12 }}>{formatINR(c.loanAmount * (c.ratePct / 100))}</td>
                <td className="px-4 py-3" style={{ color: palette.inkSoft }}>{c.payoutType}</td>
                <td className="px-4 py-3"><Pill text={c.status} tone="pending" /></td>
              </tr>
            ))}
            {commissions.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-6 text-center" style={{ color: palette.inkSoft, fontSize: 12 }}>No disbursals logged yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AnalyticsScreen() {
  const max = FUNNEL[0].count;
  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4" style={{ fontFamily: fontDisplay, color: palette.pine }}>Analytics &amp; funnel</h2>
      <div className="grid grid-cols-4 gap-3 mb-6">
        <KpiCard label="Total leads (pilot)" value="312" />
        <KpiCard label="Lead → disbursal" value="6.7%" />
        <KpiCard label="Est. cost per lead" value="₹1,850" />
        <KpiCard label="Avg bank response" value="18 days" />
      </div>
      <Card>
        <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12, fontWeight: 600 }} className="mb-4">Ghaziabad &amp; Gurgaon pilot funnel</div>
        <div className="space-y-3">
          {FUNNEL.map((f, i) => {
            const widthPct = (f.count / max) * 100;
            const dropoff = i > 0 ? Math.round(((FUNNEL[i - 1].count - f.count) / FUNNEL[i - 1].count) * 100) : null;
            return (
              <div key={f.stage}>
                <div className="flex justify-between mb-1">
                  <span style={{ fontFamily: fontBody, color: palette.ink, fontSize: 12, fontWeight: 500 }}>{f.stage}</span>
                  <span style={{ fontFamily: fontMono, color: palette.inkSoft, fontSize: 12 }}>
                    {f.count}{dropoff !== null ? ` (−${dropoff}%)` : ""}
                  </span>
                </div>
                <div className="h-3 rounded-full" style={{ background: palette.paper }}>
                  <div className="h-3 rounded-full" style={{ width: `${widthPct}%`, background: palette.route }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  const [role, setRole] = useState("Admin");
  const [section, setSection] = useState("queue");
  const [customers, setCustomers] = useState(CUSTOMERS_SEED);
  const [bankPolicies, setBankPolicies] = useState(BANK_POLICIES_SEED);
  const [tasks, setTasks] = useState(TASKS_SEED);
  const [commissions, setCommissions] = useState(COMMISSIONS_SEED);
  const [selectedId, setSelectedId] = useState(null);

  const selectedCustomer = customers.find((c) => c.id === selectedId);

  function updateCustomer(id, patch) {
    setCustomers((prev) => prev.map((c) => c.id === id ? { ...c, ...patch } : c));
  }
  function addCommission(customerId, entry) {
    setCommissions((prev) => [...prev, { id: "m" + Date.now(), customerId, status: "Expected", ...entry }]);
  }

  return (
    <div className="min-h-screen w-full flex flex-col" style={{ background: palette.paper }}>
      <TopBar role={role} setRole={(r) => { setRole(r); setSelectedId(null); setSection(NAV_BY_ROLE[r][0]); }} />
      <div className="flex flex-1">
        <Sidebar section={section} setSection={(s) => { setSection(s); setSelectedId(null); }} role={role} />
        <div className="flex-1 overflow-auto">
          {selectedCustomer ? (
            <CustomerDetail
              customer={selectedCustomer}
              bankPolicies={bankPolicies}
              onUpdate={(patch) => updateCustomer(selectedCustomer.id, patch)}
              onBack={() => setSelectedId(null)}
              onAddCommission={(entry) => addCommission(selectedCustomer.id, entry)}
            />
          ) : (
            <>
              {section === "queue" && <QueueScreen customers={customers} onOpen={setSelectedId} />}
              {section === "bankpolicies" && <BankPoliciesScreen bankPolicies={bankPolicies} setBankPolicies={setBankPolicies} />}
              {section === "tasks" && <TasksScreen tasks={tasks} setTasks={setTasks} customers={customers} />}
              {section === "commissions" && <CommissionsScreen commissions={commissions} customers={customers} bankPolicies={bankPolicies} />}
              {section === "analytics" && <AnalyticsScreen />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
