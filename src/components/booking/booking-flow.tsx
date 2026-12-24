"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CalendarCheck, CalendarPlus, Check, Clock, MapPin, MessageCircle, Pencil, Video } from "lucide-react";
import type { Appointment, Availability, Service } from "@/types";
import { Alert, Button, ButtonLink, Card, EmptyState, cn } from "../ui";
import { RadialRevealButton } from "../ui/radial-reveal-button";
import { ApiError, api, errorMessage } from "../lib/api";
import {
  addDays, addMinutes, bookingCode, formatCurrency, formatDateLong, formatTime,
  getClinicDate, modalityLabel, weekday, type Modality,
} from "../lib/format";
import { BOOKING_MIN_DAYS_AHEAD, BOOKING_WINDOW_DAYS } from "@/lib/utils";
import { site, whatsappLink } from "../site-config";
import { Calendar } from "./calendar";
import { PatientForm, type PatientFormValues } from "./patient-form";
import { Stepper } from "./stepper";
import { TimeSlots } from "./time-slots";
import { downloadIcs } from "./ics";
import { bookingSteps, ServiceSkeleton, CalendarSkeleton } from "./booking-skeleton";
const isDate = (v: string | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isTime = (v: string | null): v is string => !!v && /^\d{2}:\d{2}$/.test(v);

export function BookingFlow() {
  const params = useSearchParams();
  const today = useMemo(() => getClinicDate(), []);
  // El servidor aplica la misma ventana (src/lib/agenda.ts): aquí solo se evita ofrecer días que rechazaría.
  const minDate = addDays(today, BOOKING_MIN_DAYS_AHEAD);
  const maxDate = addDays(today, BOOKING_WINDOW_DAYS);

  const [step, setStep] = useState(0);
  const [services, setServices] = useState<Service[] | null>(null);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [calendarError, setCalendarError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [serviceId, setServiceId] = useState<string | null>(params.get("servicio"));
  const [modality, setModality] = useState<Modality>("presencial");
  const [date, setDate] = useState<string | null>(isDate(params.get("fecha")) ? params.get("fecha") : null);
  const [time, setTime] = useState<string | null>(isTime(params.get("hora")) ? params.get("hora") : null);
  const [patient, setPatient] = useState<PatientFormValues | null>(null);

  const slotsRequest = useRef(0);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [slotNotice, setSlotNotice] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [booked, setBooked] = useState<Appointment | null>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastFocused = useRef<string>("0");

  const loadCalendar = useCallback(async () => {
    setCalendarError(null);
    try {
      setAvailability(await api.availability.calendar());
    } catch (error) {
      setCalendarError(errorMessage(error));
    }
  }, []);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const allServices = await api.services.list();
      const active = allServices.filter((s) => s.active);
      setServices(active);
      setServiceId((current) => (current && active.some((s) => s.id === current) ? current : null));
    } catch (error) {
      setLoadError(errorMessage(error));
    }
  }, []);

  useEffect(() => { void load(); void loadCalendar(); }, [load, loadCalendar]);

  const service = services?.find((s) => s.id === serviceId) ?? null;

  const workingDays = useMemo(() => new Set(availability?.rules.map((r) => r.dayOfWeek)), [availability]);
  const isDayDisabled = useCallback((d: string) =>
    !workingDays.has(weekday(d)) || !!availability?.blockedDates.some((b) => b.date === d),
  [availability, workingDays]);

  const loadSlots = useCallback(async (forDate: string, forService: string, keepTime: string | null) => {
    const request = ++slotsRequest.current;
    setSlotsLoading(true);
    setSlotsError(null);
    try {
      const result = await api.availability.slots(forDate, forService);
      if (request !== slotsRequest.current) return;
      setSlots(result);
      if (keepTime && !result.includes(keepTime)) {
        setTime(null);
        setSlotNotice(`Las ${formatTime(keepTime)} ya no están libres ese día. Elige otro horario.`);
      }
    } catch (error) {
      if (request !== slotsRequest.current) return;
      setSlots([]);
      setSlotsError(errorMessage(error));
    } finally {
      if (request === slotsRequest.current) setSlotsLoading(false);
    }
  }, []);

  // Recarga horarios al cambiar día o servicio (la duración cambia los huecos posibles).
  useEffect(() => {
    if (!date || !serviceId || !availability) return;
    if (date < minDate || date > maxDate || isDayDisabled(date)) { setDate(null); setTime(null); return; }
    void loadSlots(date, serviceId, time);
    return () => { slotsRequest.current++; };
    // `time` se lee solo como valor inicial a conservar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, serviceId, availability, loadSlots]);

  // Lleva el foco al título del paso para lectores de pantalla y teclado.
  useEffect(() => {
    // Comparar con el último paso enfocado (y no un flag de "primer render") es robusto al doble efecto de StrictMode.
    const key = booked ? "done" : String(step);
    if (lastFocused.current === key) return;
    lastFocused.current = key;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.closest("section")?.scrollIntoView({ behavior: "instant", block: "start" });
  }, [step, booked]);

  async function confirm() {
    if (!service || !date || !time || !patient) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const appointment = await api.appointments.create({
        serviceId: service.id,
        date,
        time,
        patient: { name: patient.name, email: patient.email, phone: patient.phone },
        modality,
        reminderConsent: patient.reminders === true,
        ...(patient.reason ? { notes: patient.reason } : {}),
      });
      setBooked(appointment);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setTime(null);
        setSlotNotice("Alguien acaba de reservar ese horario. Elige otro, tus datos se mantienen.");
        setStep(1);
        void loadSlots(date, service.id, null);
      } else {
        setSubmitError(errorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (booked && service) {
    return <Success appointment={booked} service={service} modality={modality} headingRef={headingRef} />;
  }

  const summary = <Summary service={service} modality={modality} date={date} time={time} />;

  return (
    <section aria-labelledby="paso-titulo" className="scroll-mt-6">
      <Stepper steps={bookingSteps} current={step} />

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <div key={step} className="min-w-0 animate-rise">
          {loadError ? (
            <Alert tone="error" title="No pudimos cargar la agenda" action={<Button size="sm" variant="secondary" onClick={() => void load()}>Reintentar</Button>}>
              {loadError}
            </Alert>
          ) : step === 0 ? (
            <StepShell title="¿Qué tipo de sesión necesitas?" intro="Si es tu primera vez, te recomiendo la primera consulta." headingRef={headingRef}>
              <ServiceStep services={services} serviceId={serviceId} onService={(id) => { setServiceId(id); setSlotNotice(null); }} modality={modality} onModality={setModality} />
              <StepNav onNext={() => setStep(1)} nextDisabled={!service} nextLabel="Elegir fecha y hora" />
            </StepShell>
          ) : step === 1 ? (
            <StepShell title="Elige día y hora" intro={`Horario de Panamá. Puedes reservar desde mañana y hasta ${BOOKING_WINDOW_DAYS} días adelante.`} headingRef={headingRef}>
              {slotNotice && <Alert tone="warning" className="mb-6">{slotNotice}</Alert>}
              <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:gap-10">
                <Card className="self-start rounded-2xl p-4 shadow-lift sm:p-6 lg:p-4 xl:p-6">
                  {calendarError ? (
                    <Alert tone="error" title="No pudimos cargar el calendario"
                      action={<Button size="sm" variant="secondary" onClick={() => void loadCalendar()}>Reintentar</Button>}>
                      {calendarError}
                    </Alert>
                  ) : availability ? (
                    <Calendar value={date} today={today} min={minDate} max={maxDate} isDisabled={isDayDisabled}
                      onChange={(d) => { setSlotsLoading(true); setDate(d); setTime(null); setSlotNotice(null); }} />
                  ) : <CalendarSkeleton />}
                  {availability && <p className="mt-4 flex items-center gap-2 text-xs text-muted">
                    <span className="inline-grid size-5 place-items-center rounded-full ring-1 ring-muted" aria-hidden>{Number(today.slice(-2))}</span> Hoy
                    <span className="ml-2 line-through" aria-hidden>14</span> No disponible
                  </p>}
                </Card>
                <div>
                  <h3 className="font-display text-xl font-normal first-letter:uppercase">{date ? formatDateLong(date) : "Horarios"}</h3>
                  <p className="mb-5 mt-1 text-sm text-muted">{service ? `Sesión de ${service.durationMinutes} minutos` : ""}</p>
                  {calendarError ? null : date && serviceId ? (
                    <TimeSlots
                      slots={slots}
                      value={time}
                      onChange={(t) => { setTime(t); setSlotNotice(null); }}
                      loading={!availability || slotsLoading}
                      error={slotsError}
                      onRetry={() => void loadSlots(date, serviceId, time)}
                      emptyAction={<ButtonLink href={whatsappLink("Hola, no encuentro horario disponible para una cita.")} variant="secondary" size="sm" target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</ButtonLink>}
                    />
                  ) : (
                    <EmptyState art="calendar" title="Primero elige un día" description={availability ? "Selecciona una fecha sin tachar para ver las horas libres." : "En cuanto cargue el calendario podrás consultar las horas libres."} className="py-6" />
                  )}
                </div>
              </div>
              <StepNav onBack={() => setStep(0)} onNext={() => setStep(2)} nextDisabled={!availability || !date || !time || slotsLoading || !!slotsError || !slots.includes(time)} nextLabel="Continuar con tus datos" />
            </StepShell>
          ) : step === 2 ? (
            <StepShell title="Tus datos de contacto" intro="Los uso solo para confirmar la cita y avisarte si hay cambios." headingRef={headingRef}>
              <div className="mb-6 lg:hidden">{summary}</div>
              <PatientForm
                defaultValues={patient ?? {}}
                onBack={() => setStep(1)}
                onSubmit={(values) => { setPatient(values); setStep(3); }}
              />
            </StepShell>
          ) : (
            <StepShell title="Revisa y confirma" intro="Comprueba que todo esté bien antes de enviar la solicitud." headingRef={headingRef}>
              <Review service={service} modality={modality} date={date} time={time} patient={patient} onEdit={setStep} />
              {submitError && <Alert tone="error" title="No se pudo enviar la reserva" className="mt-6">{submitError}</Alert>}
              <p className="mt-6 text-sm leading-relaxed text-muted">
                Puedes cancelar o reprogramar sin costo hasta 24 horas antes.{" "}
                <Link href="/privacidad#cancelacion" target="_blank" className="text-navy underline underline-offset-4">Ver términos de cancelación</Link>.
              </p>
              <StepNav onBack={() => setStep(2)} onNext={() => void confirm()} nextLabel="Confirmar reserva" loading={submitting} />
            </StepShell>
          )}
        </div>

        <aside className="hidden lg:block" aria-label="Resumen de tu reserva">
          <div className="sticky top-28">{summary}</div>
        </aside>
      </div>
    </section>
  );
}

function StepShell({ title, intro, headingRef, children }: {
  title: string; intro?: string; headingRef: React.RefObject<HTMLHeadingElement | null>; children: ReactNode;
}) {
  return (
    <div>
      <h2 id="paso-titulo" ref={headingRef} tabIndex={-1} className="text-[clamp(1.75rem,1.4rem+1.5vw,2.5rem)] font-normal leading-tight tracking-tight text-navy-900 outline-none">
        {title}
      </h2>
      {intro && <p className="mt-2 text-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
}

function StepNav({ onBack, onNext, nextLabel, nextDisabled, loading }: {
  onBack?: () => void; onNext: () => void; nextLabel: string; nextDisabled?: boolean; loading?: boolean;
}) {
  return (
    <div className="mt-10 flex flex-col-reverse gap-3 border-t border-linen pt-6 sm:flex-row sm:justify-between">
      {onBack ? <Button variant="ghost" onClick={onBack} disabled={loading}>Atrás</Button> : <span />}
      <RadialRevealButton size="lg" onClick={onNext} disabled={nextDisabled} loading={loading} label={nextLabel} />
    </div>
  );
}

function ServiceStep({ services, serviceId, onService, modality, onModality }: {
  services: Service[] | null; serviceId: string | null; onService: (id: string) => void;
  modality: Modality; onModality: (m: Modality) => void;
}) {
  if (!services) {
    return <ServiceSkeleton />;
  }
  if (!services.length) {
    return <EmptyState title="No hay servicios disponibles ahora" description="Escríbeme por WhatsApp y te ayudo a encontrar una cita." action={<ButtonLink href={whatsappLink()} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</ButtonLink>} />;
  }
  return (
    <div className="space-y-10">
      <fieldset>
        <legend className="sr-only">Tipo de sesión</legend>
        <div className="grid gap-4">
          {services.map((s) => (
            <ChoiceCard key={s.id} name="servicio" checked={s.id === serviceId} onChange={() => onService(s.id)}>
              <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <p className="font-display text-xl text-navy-900">{s.name}</p>
                  <p className="mt-1 text-base text-muted">{s.description}</p>
                </div>
                <div className="flex shrink-0 items-baseline gap-3 sm:flex-col sm:items-end sm:gap-0.5">
                  <span className="font-display text-xl tabular-nums">{formatCurrency(s.price)}</span>
                  <span className="text-sm text-muted">{s.durationMinutes} min</span>
                </div>
              </div>
            </ChoiceCard>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-display text-xl font-normal">¿Cómo prefieres la sesión?</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {([
            { value: "presencial", icon: MapPin, text: "En el consultorio de Calle 50, Ciudad de Panamá." },
            { value: "online", icon: Video, text: "Videollamada segura. Te envío el enlace al confirmar." },
          ] as const).map(({ value, icon: Icon, text }) => (
            <ChoiceCard key={value} name="modalidad" checked={modality === value} onChange={() => onModality(value)}>
              <Icon className="mt-0.5 size-5 shrink-0 text-aqua-700" aria-hidden />
              <div>
                <p className="font-medium">{modalityLabel[value]}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted">{text}</p>
              </div>
            </ChoiceCard>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function ChoiceCard({ name, checked, onChange, children }: { name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className={cn(
      "relative flex cursor-pointer items-start gap-4 rounded-lg border p-4 transition-[border-color,background-color,box-shadow] duration-200 sm:p-6",
      "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-navy",
      checked ? "border-navy bg-navy-50/65 shadow-soft" : "border-stone bg-paper hover:border-navy-200 hover:shadow-lift",
    )}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span aria-hidden className={cn(
        "mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors",
        checked ? "border-navy bg-navy" : "border-muted/70 bg-white",
      )}>
        <Check className={cn("size-4 text-white transition-transform duration-200", checked ? "scale-100" : "scale-0")} strokeWidth={2} />
      </span>
      {children}
    </label>
  );
}

function Summary({ service, modality, date, time }: { service: Service | null; modality: Modality; date: string | null; time: string | null }) {
  const rows = [
    { label: "Sesión", value: service ? service.name : null },
    { label: "Modalidad", value: modalityLabel[modality] },
    { label: "Día", value: date ? formatDateLong(date) : null },
    { label: "Hora", value: time && service ? `${formatTime(time)} a ${formatTime(addMinutes(time, service.durationMinutes))}` : null },
  ];
  return (
    <div className="rounded-xl border border-linen bg-linear-to-bl from-aqua-50 via-sand to-paper p-6 shadow-lift">
      <h2 className="flex items-center gap-2 text-2xl text-navy-900"><CalendarCheck aria-hidden className="size-5 text-navy" />Tu reserva</h2>
      <dl className="mt-6 space-y-4 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-muted">{row.label}</dt>
            <dd className={cn("text-right first-letter:uppercase", row.value ? "font-medium text-ink" : "italic text-muted")}>{row.value ?? "Sin elegir"}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 flex items-baseline justify-between border-t border-dashed border-stone pt-4">
        <span className="text-sm text-muted">Total</span>
        <span className="font-display text-2xl tabular-nums">{service ? formatCurrency(service.price) : "–"}</span>
      </div>
      <p className="mt-4 text-sm text-muted">No se cobra nada por adelantado. Pagas el día de la sesión.</p>
    </div>
  );
}

function Review({ service, modality, date, time, patient, onEdit }: {
  service: Service | null; modality: Modality; date: string | null; time: string | null;
  patient: PatientFormValues | null; onEdit: (step: number) => void;
}) {
  if (!service || !date || !time || !patient) return null;
  const blocks = [
    { step: 0, title: "Sesión", lines: [`${service.name}, ${service.durationMinutes} min`, modalityLabel[modality]] },
    { step: 1, title: "Fecha y hora", lines: [formatDateLong(date), `${formatTime(time)} a ${formatTime(addMinutes(time, service.durationMinutes))}`] },
    { step: 2, title: "Tus datos", lines: [patient.name, patient.phone, patient.email, patient.reminders ? "Recordatorios por WhatsApp: sí" : "Recordatorios por WhatsApp: no", ...(patient.reason ? [`“${patient.reason}”`] : [])] },
  ];
  return (
    <div className="divide-y divide-linen overflow-hidden rounded-xl border border-linen bg-white shadow-soft">
      {blocks.map((block) => (
        <div key={block.title} className="flex items-start justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-navy">{block.title}</p>
            {block.lines.map((line, i) => (
              <p key={i} className={cn("mt-1 break-words first-letter:uppercase", i === 0 ? "text-ink" : "text-sm text-muted")}>{line}</p>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={() => onEdit(block.step)} aria-label={`Cambiar ${block.title.toLowerCase()}`}>
            <Pencil className="size-4" aria-hidden />Cambiar
          </Button>
        </div>
      ))}
      <div className="flex items-baseline justify-between bg-sand/50 p-5 sm:p-6">
        <span className="text-muted">Total a pagar el día de la sesión</span>
        <span className="font-display text-2xl tabular-nums">{formatCurrency(service.price)}</span>
      </div>
    </div>
  );
}

function Success({ appointment, service, modality, headingRef }: {
  appointment: Appointment; service: Service; modality: Modality; headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const code = bookingCode(appointment.id);
  const when = `${formatDateLong(appointment.date)}, ${formatTime(appointment.time)}`;
  const location = modality === "online" ? "Videollamada (enlace por WhatsApp o correo)" : `${site.address.street}, ${site.address.city}`;

  return (
    <section aria-labelledby="exito-titulo" className="mx-auto max-w-2xl scroll-mt-6 text-center">
      <div className="mx-auto grid size-20 place-items-center rounded-full bg-navy-50 animate-pop">
        <svg viewBox="0 0 48 48" className="size-12 text-navy" aria-hidden>
          <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
          <path d="m15 24.5 6 6 12-13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} className="animate-draw" />
        </svg>
      </div>
      <h2 id="exito-titulo" ref={headingRef} tabIndex={-1} className="mt-8 text-[clamp(2rem,1.5rem+2vw,3rem)] font-light leading-tight tracking-[-0.02em] outline-none">
        Tu solicitud de cita está registrada
      </h2>
      <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-muted">
        Te envié el resumen a <span className="font-medium text-ink [overflow-wrap:anywhere]">{appointment.patient.email}</span> y te escribiré en menos de 24 horas para confirmarla.
        {appointment.reminderConsent ? " Por WhatsApp te recordaré la cita un día antes y dos horas antes." : " Si no ves el correo, revisa la carpeta de spam."}
      </p>

      <Card className="mt-10 overflow-hidden text-left animate-rise [animation-delay:150ms]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-linen bg-sand/50 px-6 py-4">
          <span className="text-sm text-muted">Número de reserva</span>
          <span className="font-display text-xl tracking-wide tabular-nums text-navy">{code}</span>
        </div>
        <dl className="grid gap-5 p-6 sm:grid-cols-2">
          <Item icon={CalendarCheck} label="Cuándo" value={when} />
          <Item icon={Clock} label="Sesión" value={`${service.name}, ${service.durationMinutes} min`} />
          <Item icon={modality === "online" ? Video : MapPin} label={modalityLabel[modality]} value={location} />
          <Item icon={MessageCircle} label="Estado" value="Pendiente de confirmación" />
        </dl>
      </Card>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button
          variant="secondary"
          onClick={() => downloadIcs({
            id: appointment.id,
            title: `${service.name} con ${site.name}`,
            date: appointment.date,
            time: appointment.time,
            durationMinutes: appointment.durationMinutes,
            location,
            description: `Reserva ${code}. Para cambios: ${site.phoneDisplay}`,
          })}
        >
          <CalendarPlus className="size-4" aria-hidden />Añadir a mi calendario
        </Button>
        <ButtonLink href={whatsappLink(`Hola, acabo de reservar una cita (${code}) para el ${when}.`)} target="_blank" rel="noopener noreferrer">
          Avisar por WhatsApp
        </ButtonLink>
      </div>
      <p className="mt-8 text-sm text-muted">
        <Link href="/" className="text-navy underline underline-offset-4">Volver al inicio</Link>
      </p>
    </section>
  );
}

function Item({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-5 shrink-0 text-aqua-700" aria-hidden />
      <div>
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="mt-0.5 font-medium first-letter:uppercase">{value}</dd>
      </div>
    </div>
  );
}
