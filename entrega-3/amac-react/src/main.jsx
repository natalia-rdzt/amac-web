
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { RegistroProvider } from "./context/RegistroContext";

import "./styles/variables.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/componentes.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <RegistroProvider>
          <App />
        </RegistroProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);



