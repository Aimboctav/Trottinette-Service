import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { useScrollToTop } from "../../hooks/useScrollToTop";

export default function Layout() {
  useScrollToTop();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
