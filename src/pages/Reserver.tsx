import { AnimatePresence, motion, type Variants } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { Stepper } from "../components/booking/Stepper";
import { DateStrip } from "../components/booking/DateStrip";
import { SlotGrid } from "../components/booking/SlotGrid";
import { BookingForm } from "../components/booking/BookingForm";
import { SuccessScreen } from "../components/booking/SuccessScreen";
import { useBookingFlow } from "../hooks/useBookingFlow";
import { usePageMeta } from "../hooks/usePageMeta";
import { format } from "date-fns";

/* Transition entre étapes : glissement horizontal dans le sens du parcours. */
const slideVariants: Variants = {
  enter: (direction: 1 | -1) => ({ x: 48 * direction, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: 1 | -1) => ({ x: -48 * direction, opacity: 0 }),
};

export default function Reserver() {
  usePageMeta(
    "Réserver un créneau",
    "Choisissez votre créneau en ligne en 30 secondes, l'atelier confirme rapidement par email. Sans compte, sans inscription.",
  );

  const flow = useBookingFlow();
  const todayIso = format(new Date(), "yyyy-MM-dd");

  return (
    <>
      <section className="bg-dark text-white">
        <div className="mx-auto max-w-2xl px-4 py-12 md:py-16">
          <h1 className="heading-display text-4xl md:text-5xl">
            Réserver un créneau
          </h1>
          <p className="mt-4 leading-relaxed text-white/70">
            Choisissez votre créneau, l'atelier confirme rapidement par email.
            Sans compte, sans inscription.
          </p>
        </div>
      </section>

      <section className="bg-light">
        <div className="mx-auto max-w-2xl px-4 py-10 md:py-14">
          <Stepper currentStep={flow.step} />

          <div className="relative mt-10 overflow-x-clip">
            <AnimatePresence mode="wait" custom={flow.direction} initial={false}>
              <motion.div
                key={flow.step}
                custom={flow.direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                {flow.step === 1 && (
                  <div>
                    {flow.conflictMessage && (
                      <p
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm font-medium text-danger"
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        {flow.conflictMessage}
                      </p>
                    )}
                    <h2 className="heading-display text-xl">Choisissez un jour</h2>
                    <div className="mt-4">
                      <DateStrip
                        days={flow.days}
                        selectedDate={flow.selectedDate}
                        onSelect={flow.selectDate}
                      />
                    </div>
                    <h2 className="heading-display mt-8 text-xl">Puis une heure</h2>
                    <div className="mt-4">
                      <SlotGrid
                        grid={flow.slotGrid}
                        available={flow.availableSlots}
                        selectedTime={flow.selectedTime}
                        isToday={flow.selectedDate === todayIso}
                        loading={flow.loadingSlots}
                        onSelect={flow.selectSlot}
                      />
                    </div>
                  </div>
                )}

                {flow.step === 2 && <BookingForm flow={flow} />}

                {flow.step === 3 && flow.confirmedBooking && (
                  <SuccessScreen booking={flow.confirmedBooking} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}
