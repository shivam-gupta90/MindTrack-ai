import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import { ResultProvider } from "./context/ResultContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <ResultProvider>
        <App />
      </ResultProvider>
    </HashRouter>
  </React.StrictMode>
);
