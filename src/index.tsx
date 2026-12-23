import "core-js/stable";
import { ColorModeScript } from "@chakra-ui/react";
import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { App } from "./App";
import ErrorBoundary from "./components/independent/wrapper/ErrorBoundary";
import reportWebVitals from "./reportWebVitals";

const container = document.getElementById("root");
if (!container) throw new Error("Failed to find the root element");
const root = ReactDOM.createRoot(container);

root.render(
  <ErrorBoundary>
    <ColorModeScript />
    <App />
  </ErrorBoundary>
);

// Bundle berhasil dimuat, jadi muat ulang otomatis di index.html boleh dipakai lagi
try {
  sessionStorage.removeItem("__muat_ulang");
} catch {}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${process.env.PUBLIC_URL}/sw.js`)
      .catch((e) => console.error("Service worker gagal didaftarkan", e));
  });
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
