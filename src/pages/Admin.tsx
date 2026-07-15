// Dashboard de l'espace pro, MODE DÉMO : layout dédié sombre, trois onglets,
// données temps réel via bookingRepository (BroadcastChannel entre fenêtres).
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { CalendarDays, History, Inbox, LogOut, RefreshCw } from "lucide-react";
import { PendingList } from "../components/admin/PendingList";
import { PlanningWeek } from "../components/admin/PlanningWeek";
import { HistoryList } from "../components/admin/HistoryList";
import { ToastViewport, useToasts } from "../components/admin/Toasts";
import { useLiveBookings } from "../hooks/useLiveBookings";
import { logoutAdmin } from "../lib/admin-session";
import { playNotificationSound } from "../lib/notify";
import { cn } from "../lib/utils";

type Tab = "demandes" | "planning" | "historique";

const TABS: Array<{ id: Tab; label: string; icon: typeof Inbox }> = [
  { id: "demandes", label: "Demandes", icon: Inbox },
  { id: "planning", label: "Planning", icon: CalendarDays },
  { id: "historique", label: "Historique", icon: History },
];

const BASE_TITLE = "Espace pro | Trottinette Service";

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("demandes");
  const [unseenCount, setUnseenCount] = useState(0);
  const { toasts, pushToast } = useToasts();

  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  const live = useLiveBookings({
    onChange: (change) => {
      if (change.entity === "booking" && change.action === "created") {
        playNotificationSound();
        if (
          document.hidden ||
          !document.hasFocus() ||
          activeTabRef.current !== "demandes"
        ) {
          setUnseenCount((count) => count + 1);
        }
      }
    },
  });

  const pending = live.bookings.filter((b) => b.status === "pending");

  // Titre de l'onglet navigateur : "(1) Nouvelle demande" tant que non vu.
  useEffect(() => {
    document.title =
      unseenCount > 0 ? `(${unseenCount}) Nouvelle demande` : BASE_TITLE;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [unseenCount]);

  // Les demandes sont considérées vues quand l'onglet Demandes est au premier plan.
  useEffect(() => {
    const acknowledge = () => {
      if (!document.hidden && activeTabRef.current === "demandes") {
        setUnseenCount(0);
      }
    };
    acknowledge();
    window.addEventListener("focus", acknowledge);
    document.addEventListener("visibilitychange", acknowledge);
    return () => {
      window.removeEventListener("focus", acknowledge);
      document.removeEventListener("visibilitychange", acknowledge);
    };
  }, [activeTab]);

  const handleLogout = () => {
    logoutAdmin();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-dark text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-dark">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
          <div>
            <p className="heading-display text-base leading-none">
              Trottinette <span className="text-primary">Service</span>
            </p>
            <p className="mt-0.5 text-[10px] uppercase tracking-widest text-white/40">
              Espace pro · Démo
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 items-center gap-2 rounded-xl border border-white/15 px-3 text-xs font-semibold uppercase tracking-wide text-white/70 transition-colors duration-200 hover:border-danger hover:text-danger"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Quitter
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-28 pt-6 sm:pb-10">
        {/* Onglets : barre fixe en bas sur mobile, à portée de pouce */}
        <nav
          aria-label="Sections du dashboard"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-dark-card sm:static sm:mb-6 sm:rounded-2xl sm:border"
        >
          <div className="mx-auto grid max-w-2xl grid-cols-3">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === "demandes") setUnseenCount(0);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wide transition-colors duration-200 sm:h-14",
                    active ? "text-primary" : "text-white/50 hover:text-white/80",
                  )}
                >
                  <span className="relative">
                    <tab.icon className="h-5 w-5" aria-hidden="true" />
                    {tab.id === "demandes" && pending.length > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                        {pending.length}
                      </span>
                    )}
                  </span>
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>

        {live.error && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm">
            <p className="font-medium text-danger">{live.error}</p>
            <button
              type="button"
              onClick={() => void live.refresh()}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-danger/40 px-2.5 text-xs font-semibold text-danger"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Réessayer
            </button>
          </div>
        )}

        {activeTab === "demandes" && (
          <PendingList pending={pending} loading={live.loading} pushToast={pushToast} />
        )}
        {activeTab === "planning" && (
          <PlanningWeek
            bookings={live.bookings}
            blockedSlots={live.blockedSlots}
            pushToast={pushToast}
          />
        )}
        {activeTab === "historique" && (
          <HistoryList bookings={live.bookings} loading={live.loading} />
        )}
      </main>

      <ToastViewport toasts={toasts} />
    </div>
  );
}
