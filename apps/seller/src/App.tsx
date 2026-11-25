import React, { useState } from "react";
import { SellerPortalApp } from "../../../src/components/seller/SellerPortalApp";

export default function App() {
  const [session, setSession] = useState<any>(null);

  return (
    <div className="seller-app seller-sizing-min-h-screen seller-type-bg-slate-50 seller-color-text-slate-900 seller-type-font-sans">
      <SellerPortalApp
        onBackToStore={() => {
          window.location.href = "https://www.mohallashop.in";
        }}
      />
    </div>
  );
}
