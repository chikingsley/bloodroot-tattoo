import { BrowserRouter, Route, Routes } from "react-router-dom";

import { Layout } from "@/components/layout/layout";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { StudioProfileProvider } from "@/context/studio-profile";
import { ArtistPage } from "@/pages/artist-page";
import { FaqPage } from "@/pages/faq-page";
import { HomePage } from "@/pages/home-page";
import { NotFoundPage } from "@/pages/not-found-page";

export const AppRoutes = () => (
  <StudioProfileProvider>
    <ScrollToTop />
    <Layout>
      <Routes>
        <Route element={<HomePage />} path="/" />
        <Route element={<FaqPage />} path="/faq" />
        <Route element={<ArtistPage />} path="/artist/:slug" />
        <Route element={<NotFoundPage />} path="*" />
      </Routes>
    </Layout>
  </StudioProfileProvider>
);

const App = () => (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
);

export default App;
