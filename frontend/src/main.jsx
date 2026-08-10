import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "#0A2947",
              color: "#fff",
              borderRadius: "999px",
              fontSize: "14px",
              fontFamily: "'Hanken Grotesk', sans-serif",
              padding: "12px 20px",
            },
            success: { iconTheme: { primary: "#146C94", secondary: "#fff" } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
