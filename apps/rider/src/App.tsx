import React from "react";
import { RiderPortalApp } from "../../../src/components/rider/RiderPortalApp";

export default function App() {
  return (
    <div className="rider-app">
      <RiderPortalApp
        isDedicatedHost={true}
        onBackToStore={() => {
          window.location.href = "https://www.mohallashop.in";
        }}
      />
    </div>
  );
}
