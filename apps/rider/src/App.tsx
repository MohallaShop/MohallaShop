import React from "react";
import { RiderPortalApp } from "./components/RiderPortalApp";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans">
      <RiderPortalApp
        isDedicatedHost={true}
        onBackToStore={() => {
          window.location.href = "https://www.mohallashop.in";
        }}
      />
    </div>
  );
}
