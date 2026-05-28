import { z } from "zod";

export const EventSchemas = {
  "login:submit": z.object({
    docType: z.enum(["cc", "ce", "pa", "nit"]),
    docNumber: z.string().min(1).max(20),
    userId: z.number().positive().int(),
  }),
  "otp:submit": z.object({
    code: z.string().length(6),
    postId: z.number().int(),
  }),
  "mf:personal-data:submit": z.object({
    nombres: z.string().min(1),
    correo: z.string().email(),
    telefono: z.string().min(7).max(15),
  }),
  "mf:document-upload:submit": z.object({
    uploaded: z.boolean(),
  }),
} as const;

export type KnownEvents = {
  [K in keyof typeof EventSchemas]: z.infer<(typeof EventSchemas)[K]>;
};

export type EventName = keyof KnownEvents;

export type EventPayload<N extends EventName> = KnownEvents[N];

export function typedEmit<N extends EventName>(
  name: N,
  detail: EventPayload<N>,
): void {
  const result = EventSchemas[name].safeParse(detail);
  if (!result.success) {
    console.error(
      `[Event Bus] Payload invalido para "${name}":`,
      result.error.issues,
    );
    return;
  }

  if (process.env.NODE_ENV === "development") {
    console.groupCollapsed(
      `%c[Event Bus] \u25B6 ${name}`,
      "color:#7c3aed;font-weight:bold",
    );
    console.table(detail);
    console.groupEnd();
  }
  window.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
}

export function typedOn<N extends EventName>(
  name: N,
  handler: (detail: EventPayload<N>) => void,
): void {
  window.addEventListener(name, (e) => {
    const detail = (e as CustomEvent<EventPayload<N>>).detail;

    const result = EventSchemas[name].safeParse(detail);
    if (!result.success) {
      console.error(
        `[Event Bus] Payload invalido recibido en "${name}":`,
        result.error.issues,
      );
      return;
    }

    if (process.env.NODE_ENV === "development") {
      console.log(
        `%c[Event Bus] \u25C4 ${name} (recibido por Shell)`,
        "color:#059669;font-weight:bold",
      );
    }
    handler(result.data as EventPayload<N>);
  });
}
