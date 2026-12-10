import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router";
import { AnimeProvider } from "./context/anime/AnimeProvider.tsx";
import { NotificationProvider } from "./context/notification/NotificationProvider";
import "./styles/responsiveLayout/mobile.css";
/*import "./styles/responsiveLayout/tablet.css";*/
import "./styles/responsiveLayout/desktopMinorResize.css";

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
