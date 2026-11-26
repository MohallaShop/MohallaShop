import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import SitePasswordGate from "@shared/components/SitePasswordGate";
import "@shared/styles/standalone.css";
import "./styles/seller.css";
import "./styles/seller-direct.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SitePasswordGate>
      <App />
    </SitePasswordGate>
  </React.StrictMode>,
);
