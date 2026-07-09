import React, { useState, useRef, useEffect } from "react";
import {
  ArrowRight, Phone, FileText, CheckCircle2, Upload, ShieldCheck,
  Percent, MapPin, RefreshCw, Landmark, Clock, ChevronRight, Wallet,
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

const STOPS = [
  { label: "Details", icon: FileText },
  { label: "Verify", icon: Phone },
  { label: "Documents", icon: Upload },
  { label: "Matched", icon: Landmark },
  { label: "Response", icon: Clock },
];

const DOCS = [
  { key: "itr", label: "Income Tax Returns", hint: "Last 2 years" },
  { key: "bank", label: "Bank statements", hint: "Last 6 months" },
  { key: "loan", label: "Existing loan statement", hint: "From your current lender" },
  { key: "kyc", label: "KYC — PAN & Aadhaar", hint: "Clear photo or scan" },
];

const CITIES = ["Gurgaon", "Ghaziabad", "Delhi", "Noida", "Other"];
const LOAN_TYPES = [
  "Balance transfer (existing home loan)",
  "New home purchase",
  "Loan consolidation",
];
const INCOME_BANDS = [
  "₹5,00,000 – ₹8,00,000",
  "₹8,00,000 – ₹15,00,000",
  "₹15,00,000 – ₹25,00,000",
  "₹25,00,000+",
];

const BANKS = [
  { id: "union", name: "Union Bank of India", ratePct: 7.1, note: "Regular-payer slab", docsNote: "Standard KYC + ITR" },
  { id: "sbi", name: "State Bank of India", ratePct: 7.3, note: "Regular-payer slab", docsNote: "Standard KYC + ITR" },
  { id: "aadhar", name: "Aadhar Home Finance", ratePct: 8.4, note: "Includes cash cushion", docsNote: "KYC + last 6 months bank statements" },
];

const ASSUMED_CURRENT_RATE = 9.5;
const ASSUMED_TENURE_MONTHS = 180;

function calcEmi(principal, annualRatePct, months) {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}
function formatINR(n) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

const inputStyle = (hasError) => ({
  border: `1px solid ${hasError ? palette.brick : palette.line}`,
  background: palette.card,
  color: palette.ink,
  fontFamily: fontBody,
});

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-xs font-medium block mb-1.5" style={{ fontFamily: fontBody, color: palette.ink }}>
        {label}
      </span>
      {children}
      {error && (
        <span className="block mt-1" style={{ fontFamily: fontBody, color: palette.brick, fontSize: 11 }}>
          {error}
        </span>
      )}
    </label>
  );
}

function PrimaryButton({ children, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold transition-transform hover:scale-105"
      style={{
        background: palette.pine,
        color: "#fff",
        fontFamily: fontBody,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function RouteRail({ step }) {
  const activeIndex = Math.min(step - 1, STOPS.length - 1);
  const pct = (activeIndex / (STOPS.length - 1)) * 100;
  return (
    <div className="relative w-full max-w-xl mx-auto mb-2 px-6">
      <div className="relative h-1 rounded-full" style={{ background: palette.line }}>
        <div
          className="absolute top-0 left-0 h-1 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: palette.route }}
        />
        <div className="absolute transition-all duration-500" style={{ top: -7, left: `calc(${pct}% - 8px)` }}>
          <div className="w-4 h-4 rounded-full border-2" style={{ background: palette.gold, borderColor: palette.card }} />
        </div>
      </div>
      <div className="flex justify-between mt-4">
        {STOPS.map((s, i) => {
          const Icon = s.icon;
          const state = i < activeIndex ? "done" : i === activeIndex ? "current" : "upcoming";
          return (
            <div key={s.label} className="flex flex-col items-center gap-1.5" style={{ width: 56 }}>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center border"
                style={{
                  background: state === "upcoming" ? palette.card : state === "current" ? palette.pine : palette.route,
                  borderColor: state === "upcoming" ? palette.line : "transparent",
                }}
              >
                {state === "done" ? <CheckCircle2 size={16} color="#fff" /> : <Icon size={14} color={state === "upcoming" ? palette.inkSoft : "#fff"} />}
              </div>
              <span style={{ fontFamily: fontBody, color: state === "upcoming" ? palette.inkSoft : palette.ink, fontWeight: state === "current" ? 700 : 500, fontSize: 10.5 }}>
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TopBar() {
  return (
    <div className="flex items-center justify-between max-w-2xl mx-auto px-6 pt-6 pb-4">
      <span style={{ fontFamily: fontDisplay, color: palette.pine, fontWeight: 700, fontSize: 20 }}>HL Drive</span>
      <span className="px-2 py-1 rounded-full" style={{ background: palette.card, border: `1px solid ${palette.line}`, color: palette.inkSoft, fontFamily: fontBody, fontSize: 10 }}>
        Prototype
      </span>
    </div>
  );
}

function Hero({ onStart }) {
  const stats = [
    { icon: Percent, k: "From 7%", d: "Rate for regular payers" },
    { icon: Wallet, k: "₹0", d: "Cost to you" },
    { icon: Clock, k: "15–30 days", d: "Typical bank response" },
  ];
  return (
    <div className="max-w-2xl mx-auto text-center pt-6 pb-16 px-6">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-8" style={{ background: palette.card, border: `1px solid ${palette.line}` }}>
        <MapPin size={13} color={palette.route} />
        <span style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }}>Ghaziabad &amp; Gurgaon pilot now open</span>
      </div>
      <h1 className="text-5xl mb-5" style={{ fontFamily: fontDisplay, color: palette.pine, lineHeight: 1.05 }}>
        Your EMI,<br />renegotiated.
      </h1>
      <p className="mb-10 max-w-md mx-auto text-base" style={{ fontFamily: fontBody, color: palette.inkSoft }}>
        Move your home loan to a better rate, or free up cash from what you're already paying — at no cost to you. We handle the banks.
      </p>
      <div className="max-w-xs mx-auto">
        <PrimaryButton onClick={onStart}>Start your journey <ArrowRight size={16} /></PrimaryButton>
      </div>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }} className="mt-4">Takes about 3 minutes · No cost, no obligation</p>

      <div className="grid grid-cols-3 gap-4 mt-14 text-left">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.k} className="rounded-xl p-4" style={{ background: palette.card, border: `1px solid ${palette.line}` }}>
              <Icon size={16} color={palette.route} />
              <div className="mt-2 text-lg" style={{ fontFamily: fontDisplay, color: palette.pine }}>{s.k}</div>
              <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }} className="mt-0.5">{s.d}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DetailsForm({ data, setData, onNext }) {
  const [errors, setErrors] = useState({});
  function validate() {
    const e = {};
    if (!data.name.trim()) e.name = "Tell us your name.";
    if (!/^[6-9]\d{9}$/.test(data.phone)) e.phone = "Enter a valid 10-digit mobile number.";
    if (!data.income) e.income = "Choose your approximate income.";
    if (!data.city) e.city = "Choose your city.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }
  return (
    <div className="max-w-md mx-auto px-6 pb-16">
      <h2 className="text-2xl mb-1.5" style={{ fontFamily: fontDisplay, color: palette.pine }}>Tell us about your loan</h2>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>A few basics so we can start matching you to banks.</p>
      <div className="space-y-4 mt-8">
        <Field label="Full name" error={errors.name}>
          <input value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} placeholder="As per PAN"
            className="w-full rounded-lg px-3 py-2.5 text-sm outline-none" style={inputStyle(errors.name)} />
        </Field>
        <Field label="Mobile number" error={errors.phone}>
          <div className="flex items-center gap-2 rounded-lg px-3 py-2.5" style={inputStyle(errors.phone)}>
            <span style={{ fontFamily: fontMono, color: palette.inkSoft, fontSize: 14 }}>+91</span>
            <input value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              placeholder="98765 43210" className="flex-1 outline-none bg-transparent text-sm" style={{ fontFamily: fontMono, color: palette.ink }} />
          </div>
        </Field>
        <Field label="Annual income" error={errors.income}>
          <select value={data.income} onChange={(e) => setData({ ...data, income: e.target.value })}
            className="w-full rounded-lg px-3 py-2.5 text-sm outline-none" style={inputStyle(errors.income)}>
            <option value="">Select a range</option>
            {INCOME_BANDS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="Current outstanding loan (approx.)">
          <input value={data.loanAmount} onChange={(e) => setData({ ...data, loanAmount: e.target.value.replace(/\D/g, "") })}
            placeholder="e.g. 4500000" className="w-full rounded-lg px-3 py-2.5 text-sm outline-none" style={inputStyle(false)} />
        </Field>
        <Field label="What are you looking for?">
          <select value={data.loanType} onChange={(e) => setData({ ...data, loanType: e.target.value })}
            className="w-full rounded-lg px-3 py-2.5 text-sm outline-none" style={inputStyle(false)}>
            {LOAN_TYPES.map((l) => <option key={l}>{l}</option>)}
          </select>
        </Field>
        <Field label="City" error={errors.city}>
          <select value={data.city} onChange={(e) => setData({ ...data, city: e.target.value })}
            className="w-full rounded-lg px-3 py-2.5 text-sm outline-none" style={inputStyle(errors.city)}>
            <option value="">Select city</option>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
      </div>
      <div className="mt-8">
        <PrimaryButton onClick={() => validate() && onNext()}>Continue <ArrowRight size={16} /></PrimaryButton>
      </div>
      <p className="text-center mt-3" style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>
        By continuing you agree to be contacted about this application.
      </p>
    </div>
  );
}

function OtpScreen({ phone, onVerified, onBack }) {
  const [digits, setDigits] = useState(Array(6).fill(""));
  const [error, setError] = useState("");
  const [resendIn, setResendIn] = useState(30);
  const refs = useRef([]);
  useEffect(() => {
    const t = setInterval(() => setResendIn((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);
  function handleChange(i, val) {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits]; next[i] = val; setDigits(next);
    if (val && i < 5) refs.current[i + 1]?.focus();
  }
  function handleKeyDown(i, e) {
    if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
  }
  function verify() {
    const code = digits.join("");
    if (code.length < 6) { setError("Enter all 6 digits."); return; }
    if (code === "123456") { setError(""); onVerified(); }
    else setError("That code didn't match. Check your messages and try again.");
  }
  return (
    <div className="max-w-sm mx-auto px-6 pb-16 text-center">
      <ShieldCheck size={28} color={palette.route} className="mx-auto mb-4" />
      <h2 className="text-2xl mb-1.5" style={{ fontFamily: fontDisplay, color: palette.pine }}>Verify your number</h2>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>
        We sent a 6-digit code to +91 {phone || "your number"}.<br />Prototype tip: enter <strong>123456</strong>.
      </p>
      <div className="flex justify-center gap-2 mt-8">
        {digits.map((d, i) => (
          <input key={i} ref={(el) => (refs.current[i] = el)} value={d} onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)} maxLength={1} className="w-11 text-center text-lg rounded-lg outline-none"
            style={{ fontFamily: fontMono, border: `1.5px solid ${error ? palette.brick : palette.line}`, background: palette.card, color: palette.ink, height: 52 }} />
        ))}
      </div>
      {error && <p style={{ color: palette.brick, fontFamily: fontBody, fontSize: 12 }} className="mt-3">{error}</p>}
      <div className="mt-8"><PrimaryButton onClick={verify}>Verify &amp; continue</PrimaryButton></div>
      <button onClick={() => resendIn === 0 && setResendIn(30)} disabled={resendIn > 0}
        className="mt-4 flex items-center gap-1 justify-center mx-auto"
        style={{ fontFamily: fontBody, color: resendIn > 0 ? palette.inkSoft : palette.route, fontSize: 12, cursor: resendIn > 0 ? "default" : "pointer" }}>
        <RefreshCw size={12} /> {resendIn > 0 ? `Resend code in ${resendIn}s` : "Resend code"}
      </button>
      <button onClick={onBack} className="underline mt-6" style={{ color: palette.inkSoft, fontFamily: fontBody, fontSize: 12 }}>Change number</button>
    </div>
  );
}

function UploadScreen({ uploaded, setUploaded, onNext }) {
  function handleFile(key, file) {
    if (!file) return;
    setUploaded((prev) => ({ ...prev, [key]: file.name }));
  }
  const doneCount = DOCS.filter((d) => uploaded[d.key]).length;
  const allDone = doneCount === DOCS.length;
  return (
    <div className="max-w-md mx-auto px-6 pb-16">
      <h2 className="text-2xl mb-1.5" style={{ fontFamily: fontDisplay, color: palette.pine }}>Upload your documents</h2>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>Everything's encrypted and only shared with your matched banks.</p>
      <div className="space-y-3 mt-8">
        {DOCS.map((d) => {
          const done = !!uploaded[d.key];
          return (
            <label key={d.key} className="flex items-center justify-between rounded-xl px-4 py-3.5 cursor-pointer"
              style={{ background: palette.card, border: `1px solid ${done ? palette.route : palette.line}` }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: done ? palette.route : palette.paper }}>
                  {done ? <CheckCircle2 size={16} color="#fff" /> : <Upload size={15} color={palette.inkSoft} />}
                </div>
                <div>
                  <div className="text-sm font-medium" style={{ fontFamily: fontBody, color: palette.ink }}>{d.label}</div>
                  <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>{done ? uploaded[d.key] : d.hint}</div>
                </div>
              </div>
              <input type="file" className="hidden" onChange={(e) => handleFile(d.key, e.target.files[0])} />
              <ChevronRight size={16} color={palette.inkSoft} />
            </label>
          );
        })}
      </div>
      <div className="mt-8">
        <PrimaryButton onClick={onNext} disabled={!allDone}>
          {allDone ? "Submit documents" : `${doneCount}/${DOCS.length} uploaded`} <ArrowRight size={16} />
        </PrimaryButton>
      </div>
    </div>
  );
}

function Modal({ onClose, children }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center p-6 z-50" style={{ background: "rgba(22,53,44,0.45)" }} onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl p-6" style={{ background: palette.card }} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function BankDetailModal({ bank, principal, onBack, onSelect }) {
  const currentEmi = calcEmi(principal, ASSUMED_CURRENT_RATE, ASSUMED_TENURE_MONTHS);
  const newEmi = calcEmi(principal, bank.ratePct, ASSUMED_TENURE_MONTHS);
  const savings = Math.max(currentEmi - newEmi, 0);
  return (
    <Modal onClose={onBack}>
      <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12, fontWeight: 600 }}>Bank details</div>
      <h3 className="text-xl mt-1 mb-4" style={{ fontFamily: fontDisplay, color: palette.pine }}>{bank.name}</h3>
      <div className="rounded-xl p-4" style={{ background: palette.paper }}>
        <div className="flex justify-between mb-2">
          <span style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }}>Current EMI (est.)</span>
          <span style={{ fontFamily: fontMono, color: palette.ink, fontSize: 13 }}>{formatINR(currentEmi)}/mo</span>
        </div>
        <div className="flex justify-between mb-2">
          <span style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }}>New EMI at {bank.ratePct}%</span>
          <span style={{ fontFamily: fontMono, color: palette.route, fontSize: 13, fontWeight: 700 }}>{formatINR(newEmi)}/mo</span>
        </div>
        <div className="h-px my-2" style={{ background: palette.line }} />
        <div className="flex justify-between">
          <span style={{ fontFamily: fontBody, color: palette.ink, fontSize: 12, fontWeight: 600 }}>You save</span>
          <span style={{ fontFamily: fontMono, color: palette.gold, fontSize: 14, fontWeight: 700 }}>{formatINR(savings)}/mo</span>
        </div>
      </div>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 10 }} className="mt-2">
        Estimated — assumes a 15-year remaining tenure and a current rate of {ASSUMED_CURRENT_RATE}%. Actual figures depend on your loan documents.
      </p>
      <div className="mt-4" style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }}>
        Documents needed: {bank.docsNote}
      </div>
      <div className="mt-6"><PrimaryButton onClick={onSelect}>Select this bank</PrimaryButton></div>
      <button onClick={onBack} className="underline mt-3 block mx-auto" style={{ color: palette.inkSoft, fontFamily: fontBody, fontSize: 12 }}>
        Back to matches
      </button>
    </Modal>
  );
}

function ConfirmSelectModal({ bank, onCancel, onConfirm }) {
  return (
    <Modal onClose={onCancel}>
      <div className="w-10 h-10 rounded-full flex items-center justify-center mb-4" style={{ background: palette.paper }}>
        <ShieldCheck size={18} color={palette.brick} />
      </div>
      <h3 className="text-lg mb-2" style={{ fontFamily: fontDisplay, color: palette.pine }}>Confirm your choice</h3>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>
        Choosing <strong>{bank.name}</strong> stops outreach to your other matched banks for now. You can request new matches later if needed.
      </p>
      <div className="mt-6"><PrimaryButton onClick={onConfirm}>Confirm selection</PrimaryButton></div>
      <button onClick={onCancel} className="underline mt-3 block mx-auto" style={{ color: palette.inkSoft, fontFamily: fontBody, fontSize: 12 }}>
        Go back
      </button>
    </Modal>
  );
}

function MatchedScreen({ principal, excludeIds, onSelectBank }) {
  const [phase, setPhase] = useState("matching");
  const [viewBank, setViewBank] = useState(null);
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setPhase("matched"), 1800);
    return () => clearTimeout(t);
  }, []);
  const banks = BANKS.filter((b) => !excludeIds.includes(b.id));
  return (
    <div className="max-w-md mx-auto px-6 pb-16">
      <h2 className="text-2xl mb-1.5" style={{ fontFamily: fontDisplay, color: palette.pine }}>
        {phase === "matching" ? "Finding your matches…" : "You're matched."}
      </h2>
      {phase === "matching" ? (
        <div className="flex flex-col items-center py-16">
          <div className="w-10 h-10 rounded-full border-2 animate-spin mb-4" style={{ borderColor: palette.line, borderTopColor: palette.route }} />
          <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 12 }}>Comparing your profile against live bank policies…</p>
        </div>
      ) : banks.length === 0 ? (
        <div className="rounded-xl p-5 mt-6" style={{ background: palette.paper, border: `1px dashed ${palette.line}` }}>
          <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>
            No matched banks remain right now. Our team will manually search for other options and reach out to you.
          </p>
        </div>
      ) : (
        <>
          <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>Tap a bank to compare EMIs and select one to move forward.</p>
          <div className="space-y-3 mt-6">
            {banks.map((b) => (
              <button key={b.id} onClick={() => setViewBank(b)} className="w-full text-left rounded-xl p-4 flex justify-between items-center"
                style={{ background: palette.card, border: `1px solid ${palette.line}` }}>
                <div>
                  <div className="text-sm font-medium" style={{ fontFamily: fontBody, color: palette.ink }}>{b.name}</div>
                  <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }} className="mt-0.5">{b.note}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-lg" style={{ fontFamily: fontDisplay, color: palette.route }}>{b.ratePct}%</span>
                  <ChevronRight size={16} color={palette.inkSoft} />
                </div>
              </button>
            ))}
          </div>
        </>
      )}
      {viewBank && !confirming && (
        <BankDetailModal bank={viewBank} principal={principal} onBack={() => setViewBank(null)} onSelect={() => setConfirming(true)} />
      )}
      {viewBank && confirming && (
        <ConfirmSelectModal bank={viewBank} onCancel={() => setConfirming(false)} onConfirm={() => onSelectBank(viewBank.id)} />
      )}
    </div>
  );
}

function SentToBankScreen({ bank, onOutcome }) {
  return (
    <div className="max-w-md mx-auto px-6 pb-16">
      <h2 className="text-2xl mb-1.5" style={{ fontFamily: fontDisplay, color: palette.pine }}>Sent to {bank.name}</h2>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>
        Your documents were sent today. Typical response time is 15–30 days — we'll notify you the moment {bank.name} replies.
      </p>
      <div className="rounded-xl p-4 mt-6 flex items-center gap-3" style={{ background: palette.card, border: `1px solid ${palette.line}` }}>
        <Clock size={18} color={palette.route} />
        <div>
          <div className="text-sm font-medium" style={{ fontFamily: fontBody, color: palette.ink }}>Day 1 of 15–30</div>
          <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>Awaiting bank response</div>
        </div>
      </div>
      <div className="rounded-xl p-4 mt-8" style={{ border: `1px dashed ${palette.line}` }}>
        <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 10.5 }} className="mb-3 uppercase tracking-wide">
          Prototype controls — simulate the bank's reply
        </div>
        <div className="flex gap-2">
          <button onClick={() => onOutcome("approved")} className="flex-1 rounded-lg py-2 text-xs font-medium" style={{ border: `1px solid ${palette.route}`, color: palette.route, fontFamily: fontBody }}>Approve</button>
          <button onClick={() => onOutcome("moredocs")} className="flex-1 rounded-lg py-2 text-xs font-medium" style={{ border: `1px solid ${palette.gold}`, color: palette.gold, fontFamily: fontBody }}>Need docs</button>
          <button onClick={() => onOutcome("rejected")} className="flex-1 rounded-lg py-2 text-xs font-medium" style={{ border: `1px solid ${palette.brick}`, color: palette.brick, fontFamily: fontBody }}>Reject</button>
        </div>
      </div>
    </div>
  );
}

function OutcomeScreen({ outcome, bank, onResolveDocs, onFindNewMatches, onRestart }) {
  const [resubmitted, setResubmitted] = useState(false);

  if (outcome === "approved") {
    return (
      <div className="max-w-md mx-auto px-6 pb-16 text-center">
        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: palette.route }}>
          <CheckCircle2 size={22} color="#fff" />
        </div>
        <h2 className="text-2xl mb-2" style={{ fontFamily: fontDisplay, color: palette.pine }}>Approved by {bank.name}</h2>
        <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>
          {bank.name} will now reach out to complete final formalities and disbursal. Your relationship manager will keep you posted at each step.
        </p>
        <button onClick={onRestart} className="underline mt-8" style={{ color: palette.inkSoft, fontFamily: fontBody, fontSize: 11 }}>Restart demo</button>
      </div>
    );
  }

  if (outcome === "moredocs") {
    return (
      <div className="max-w-md mx-auto px-6 pb-16">
        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: palette.gold }}>
          <FileText size={20} color="#fff" />
        </div>
        <h2 className="text-2xl mb-2 text-center" style={{ fontFamily: fontDisplay, color: palette.pine }}>{bank.name} needs one more document</h2>
        <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }} className="text-center">
          This is common — usually a clearer bank statement or an updated loan closure letter.
        </p>
        {!resubmitted ? (
          <label className="flex items-center justify-between rounded-xl px-4 py-3.5 cursor-pointer mt-6" style={{ background: palette.card, border: `1px solid ${palette.line}` }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: palette.paper }}>
                <Upload size={15} color={palette.inkSoft} />
              </div>
              <div>
                <div className="text-sm font-medium" style={{ fontFamily: fontBody, color: palette.ink }}>Upload requested document</div>
                <div style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>PDF or photo</div>
              </div>
            </div>
            <input type="file" className="hidden" onChange={(e) => e.target.files[0] && setResubmitted(true)} />
            <ChevronRight size={16} color={palette.inkSoft} />
          </label>
        ) : (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-4 justify-center">
              <CheckCircle2 size={16} color={palette.route} />
              <span style={{ fontFamily: fontBody, color: palette.ink, fontSize: 13 }}>Document received</span>
            </div>
            <PrimaryButton onClick={onResolveDocs}>Resend to {bank.name}</PrimaryButton>
          </div>
        )}
        <button onClick={onRestart} className="underline mt-8 block mx-auto" style={{ color: palette.inkSoft, fontFamily: fontBody, fontSize: 11 }}>Restart demo</button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-6 pb-16 text-center">
      <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: palette.brick }}>
        <ShieldCheck size={20} color="#fff" />
      </div>
      <h2 className="text-2xl mb-2" style={{ fontFamily: fontDisplay, color: palette.pine }}>{bank.name} couldn't proceed</h2>
      <p style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 13 }}>
        This can happen. Since matching was exclusive to this bank, we'll need to check for fresh matches from your remaining eligible banks.
      </p>
      <div className="mt-6"><PrimaryButton onClick={onFindNewMatches}>Find new matches</PrimaryButton></div>
      <button onClick={onRestart} className="underline mt-6" style={{ color: palette.inkSoft, fontFamily: fontBody, fontSize: 11 }}>Restart demo</button>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ name: "", phone: "", income: "", loanAmount: "", loanType: LOAN_TYPES[0], city: "" });
  const [uploaded, setUploaded] = useState({});
  const [selectedBankId, setSelectedBankId] = useState(null);
  const [excludedBankIds, setExcludedBankIds] = useState([]);
  const [outcome, setOutcome] = useState(null);

  const principal = Number(data.loanAmount) || 4000000;
  const selectedBank = BANKS.find((b) => b.id === selectedBankId);

  function restart() {
    setStep(0);
    setData({ name: "", phone: "", income: "", loanAmount: "", loanType: LOAN_TYPES[0], city: "" });
    setUploaded({});
    setSelectedBankId(null);
    setExcludedBankIds([]);
    setOutcome(null);
  }
  function handleSelectBank(bankId) {
    setSelectedBankId(bankId);
    setOutcome(null);
    setStep(5);
  }
  function handleOutcome(result) {
    setOutcome(result);
    setStep(6);
  }
  function handleResolveDocs() {
    setOutcome("approved");
  }
  function handleFindNewMatches() {
    setExcludedBankIds((prev) => [...prev, selectedBankId]);
    setSelectedBankId(null);
    setOutcome(null);
    setStep(4);
  }

  return (
    <div className="min-h-screen w-full" style={{ background: palette.paper }}>
      <TopBar />
      {step > 0 && (
        <div className="pt-2">
          <RouteRail step={step} />
          {step < 4 && (
            <p className="text-center -mt-1 mb-6" style={{ fontFamily: fontBody, color: palette.inkSoft, fontSize: 11 }}>
              {4 - step} stop{4 - step === 1 ? "" : "s"} to your new EMI
            </p>
          )}
        </div>
      )}
      {step === 0 && <Hero onStart={() => setStep(1)} />}
      {step === 1 && <DetailsForm data={data} setData={setData} onNext={() => setStep(2)} />}
      {step === 2 && <OtpScreen phone={data.phone} onVerified={() => setStep(3)} onBack={() => setStep(1)} />}
      {step === 3 && <UploadScreen uploaded={uploaded} setUploaded={setUploaded} onNext={() => setStep(4)} />}
      {step === 4 && <MatchedScreen principal={principal} excludeIds={excludedBankIds} onSelectBank={handleSelectBank} />}
      {step === 5 && selectedBank && <SentToBankScreen bank={selectedBank} onOutcome={handleOutcome} />}
      {step === 6 && selectedBank && (
        <OutcomeScreen outcome={outcome} bank={selectedBank} onResolveDocs={handleResolveDocs} onFindNewMatches={handleFindNewMatches} onRestart={restart} />
      )}
    </div>
  );
}
