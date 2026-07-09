import React, { useState } from "react";
import CustomerJourney from "./CustomerJourney.jsx";
import OpsDashboard from "./OpsDashboard.jsx";

const btnStyle = {
  padding: "12px 28px",
  borderRadius: 8,
  background: "#16352C",
  color: "#fff",
  border: "none",
  fontSize: 14,
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  cursor: "pointer",
};
const backStyle = {
  position: "fixed",
  top: 12,
  left: 12,
  zIndex: 100,
  padding: "6px 14px",
  borderRadius: 6,
  background: "#FBFAF6",
  border: "1px solid #D8DCCF",
  fontSize: 12,
  fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  cursor: "pointer",
};

function Wrapper({ children, onBack }) {
  return (
    <div>
      <button onClick={onBack} style={backStyle}>← Back</button>
      {children}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("landing");

  if (view === "customer") {
    return <Wrapper onBack={() => setView("landing")}><CustomerJourney /></Wrapper>;
  }
  if (view === "ops") {
    return <Wrapper onBack={() => setView("landing")}><OpsDashboard /></Wrapper>;
  }
  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 16,
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      background: "#EFF2EA",
    }}>
      <h1 style={{ fontFamily: "'Iowan Old Style', Georgia, serif", color: "#16352C", fontSize: 32, marginBottom: 8 }}>
        HL Drive Prototypes
      </h1>
      <button onClick={() => setView("customer")} style={btnStyle}>Customer journey</button>
      <button onClick={() => setView("ops")} style={btnStyle}>Ops dashboard</button>
    </div>
  );
}
