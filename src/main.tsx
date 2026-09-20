import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import SitePasswordGate from "./components/SitePasswordGate";
import ErrorBoundaryPage from "./components/ErrorBoundaryPage";
import "leaflet/dist/leaflet.css";
import "./styles/index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundaryPage>
      <SitePasswordGate>
        <App />
      </SitePasswordGate>
    </ErrorBoundaryPage>
  </React.StrictMode>,
);
