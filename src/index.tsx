import React from "react";
import ReactDOM from "react-dom/client";
import "./index.scss";
import App from "./App";
import init from "rust8-wasm/rust8_wasm";

console.log("Opcode Arcade | By Maruf");

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);

init().then(() =>
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
);
