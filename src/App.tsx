import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import Layout from "./components/layout/Layout";
import { RequireAdmin } from "./components/admin/RequireAdmin";
import { Spinner } from "./components/ui/Spinner";

// Chargement paresseux : chaque page part dans son propre chunk.
const Home = lazy(() => import("./pages/Home"));
const Services = lazy(() => import("./pages/Services"));
const Reserver = lazy(() => import("./pages/Reserver"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const BrandPreview = lazy(() => import("./pages/BrandPreview"));
const DemoReset = lazy(() => import("./pages/DemoReset"));

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-light">
      <Spinner size="lg" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/reserver" element={<Reserver />} />
            <Route path="/contact" element={<Contact />} />
            {/* Page temporaire : validation des logos, à supprimer après accord. */}
            <Route path="/brand-preview" element={<BrandPreview />} />
            {/* Page cachée d'outillage démo, disparaîtra en Phase 2. */}
            <Route path="/demo-reset" element={<DemoReset />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          {/* Espace pro : layout dédié, sans header ni footer publics. */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
