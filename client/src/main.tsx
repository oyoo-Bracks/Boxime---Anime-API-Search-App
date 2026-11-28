import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router";
import { AnimeProvider } from "./context/anime/AnimeProvider.tsx";
import { NotificationProvider } from "./context/notification/NotificationProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <NotificationProvider>
        <AnimeProvider>
          <App />
        </AnimeProvider>
      </NotificationProvider>
    </BrowserRouter>
  </StrictMode>,
);
