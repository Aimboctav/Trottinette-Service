import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { buttonVariants } from "../ui/Button";
import { cn, scrollToTop } from "../../lib/utils";
import { navItems } from "./nav";

function navLinkClasses(isActive: boolean) {
  return cn(
    "text-sm font-medium transition-colors duration-200 hover:text-primary",
    isActive ? "text-primary" : "text-white/80",
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  /* Couvre aussi le clic vers la page déjà affichée : ferme le menu et
     remonte en haut, ce que le changement de route ne déclenche pas. */
  const handleNavClick = () => {
    setOpen(false);
    scrollToTop();
  };

  return (
    <header className="sticky top-0 z-50 bg-dark text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link
          to="/"
          onClick={handleNavClick}
          className="heading-display shrink-0 whitespace-nowrap text-base leading-none transition-opacity duration-200 hover:opacity-80 sm:text-lg"
        >
          Trottinette <span className="text-primary">Service</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigation principale">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={handleNavClick}
              className={({ isActive }) => navLinkClasses(isActive)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            to="/reserver"
            onClick={handleNavClick}
            className={buttonVariants({ size: "sm", className: "whitespace-nowrap" })}
          >
            <span className="sm:hidden">Réserver</span>
            <span className="hidden sm:inline">Réserver un créneau</span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-xl transition-colors duration-200 hover:bg-white/10 md:hidden"
          >
            <motion.span
              animate={open ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.2 }}
              className="block h-0.5 w-6 rounded-full bg-white"
            />
            <motion.span
              animate={open ? { opacity: 0 } : { opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="block h-0.5 w-6 rounded-full bg-white"
            />
            <motion.span
              animate={open ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.2 }}
              className="block h-0.5 w-6 rounded-full bg-white"
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            aria-label="Navigation mobile"
            className="overflow-hidden border-t border-white/10 bg-dark md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={handleNavClick}
                  className={({ isActive }) =>
                    cn(
                      "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                      isActive
                        ? "bg-white/5 text-primary"
                        : "text-white/80 hover:bg-white/5 hover:text-white",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
