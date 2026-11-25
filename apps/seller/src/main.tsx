import SitePasswordGate from "../../../src/components/SitePasswordGate";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "@/styles/standalone.css";
import "./seller.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SitePasswordGate><App /></SitePasswordGate>
  </React.StrictMode>
);
