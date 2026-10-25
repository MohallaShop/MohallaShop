import React, { useState } from "react";
import { SellerPortalApp } from "./components/SellerPortalApp";

export default function App() {
  const [session, setSession] = useState<any>(null);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <SellerPortalApp
        isDedicatedHost={true}
        onBackToStore={() => {
          window.location.href = "https://www.mohallashop.in";
        }}
      />
    </div>
  );
}
