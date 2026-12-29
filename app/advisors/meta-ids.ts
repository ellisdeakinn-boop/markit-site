// Event IDs shared by the browser pixel and the Conversions API, so Meta counts
// each event once. Used on both sides: keep it free of server-only imports.

export const applicationEventIds = (base: string) => ({
  submit: `${base}-submit`,
  qualified: `${base}-qualified`,
});

/** Calendly's invitee URI ends in the invitee's ID; the webhook and the widget both see it. */
export const scheduleEventId = (inviteeUri: string) =>
  `schedule-${inviteeUri.split("/").filter(Boolean).pop() ?? inviteeUri}`;
