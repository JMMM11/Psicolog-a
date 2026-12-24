import { RadialRevealButton } from "../ui/radial-reveal-button";

export function BookingLink({ light = false }: { light?: boolean }) {
  return (
    <RadialRevealButton
      href="/reservar" label="Agendar una cita" arrow="right" magnetic
      tone={light ? "paper" : "blue"} size="lg"
      className={`min-h-14 w-fit gap-4 px-8 ${light ? "" : "mt-8"}`}
    />
  );
}
