// Upward calendar helper.
// Turns events passed in the link into a calendar (.ics) file, so tapping
// "Add to Apple Calendar" on an iPhone opens the Add to Calendar screen.
// It stores nothing and needs no login (deploy with verify_jwt = false).
//
// Link format: /functions/v1/rooted-calendar?ev=<base64url JSON>
// JSON: [{ "t": "title", "d": "2026-12-17", "tm": "06:30", "m": 30 }, ...]

const pad = (n: number) => String(n).padStart(2, "0");
const esc = (t: string) =>
  t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

type Ev = { t: string; d: string; tm?: string; m?: number; r?: string };

function decode(raw: string): Ev[] {
  const b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function local(date: string, time: string, addMin = 0): string {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const x = new Date(Date.UTC(y, mo - 1, d, h, mi + addMin));
  return `${x.getUTCFullYear()}${pad(x.getUTCMonth() + 1)}${pad(x.getUTCDate())}T${pad(x.getUTCHours())}${pad(x.getUTCMinutes())}00`;
}

function nextDay(date: string): string {
  const [y, mo, d] = date.split("-").map(Number);
  const x = new Date(Date.UTC(y, mo - 1, d + 1));
  return `${x.getUTCFullYear()}${pad(x.getUTCMonth() + 1)}${pad(x.getUTCDate())}`;
}

Deno.serve((req: Request) => {
  const url = new URL(req.url);
  const raw = url.searchParams.get("ev") ?? "";
  // Alarm: minutes before (0 = at the time, -1 = none). Default 10.
  const al = Math.max(-1, Math.min(1440, parseInt(url.searchParams.get("a") ?? "10", 10) || 0));
  let evs: Ev[];
  try {
    evs = decode(raw);
  } catch {
    return new Response("That calendar link is not valid.", { status: 400 });
  }
  if (!Array.isArray(evs) || evs.length === 0 || evs.length > 50) {
    return new Response("That calendar link is not valid.", { status: 400 });
  }

  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Upward//EN", "CALSCALE:GREGORIAN"];

  for (const e of evs) {
    const title = String(e.t ?? "").slice(0, 200);
    const d = String(e.d ?? "");
    const tm = String(e.tm ?? "");
    const mins = Math.min(Math.max(Number(e.m) || 30, 5), 24 * 60);
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    lines.push("BEGIN:VEVENT", `UID:${crypto.randomUUID()}@rooted`, `DTSTAMP:${stamp}`);
    if (/^\d{2}:\d{2}$/.test(tm)) {
      // Floating local time: shows at this time in the phone's own time zone.
      lines.push(`DTSTART:${local(d, tm)}`, `DTEND:${local(d, tm, mins)}`);
      if (al >= 0) lines.push("BEGIN:VALARM", `TRIGGER:${al === 0 ? "PT0M" : `-PT${al}M`}`, "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "END:VALARM");
    } else {
      lines.push(`DTSTART;VALUE=DATE:${d.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${nextDay(d)}`);
      if (al >= 0) lines.push("BEGIN:VALARM", "TRIGGER:PT8H", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "END:VALARM");
    }
    const rr = String(e.r ?? "");
    if (/^[A-Z0-9=;,]{1,120}$/.test(rr)) lines.push(`RRULE:${rr}`);
    lines.push(`SUMMARY:${esc(title)}`, "DESCRIPTION:Planned in Upward", "END:VEVENT");
  }
  lines.push("END:VCALENDAR");

  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="rooted.ics"',
      "Cache-Control": "no-store",
    },
  });
});
