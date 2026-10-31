import React, { useState } from "react";
import { SellerPortalApp } from "./components/SellerPortalApp";

export default function App() {
  const [session, setSession] = useState<any>(null);

  return (
    <div className="seller-app seller-sizing-min-h-screen seller-type-bg-slate-50 seller-color-text-slate-900 seller-type-font-sans">
      <SellerPortalApp
        isDedicatedHost={true}
        onBackToStore={() => {
          window.location.href = "https://www.mohallashop.in";
        }}
      />
    </div>
  );
}
