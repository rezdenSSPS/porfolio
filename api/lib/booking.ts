import { and, asc, gte, lt } from 'drizzle-orm'
import { db, schema } from './db.js'
import { esc, sendViaResend, FROM_ADDRESS, OWNER_ADDRESS } from './contact.js'

// 15-minute calls, booked straight from the site.
//
// Availability is a simple weekly rule in Prague time, set by env vars so it can
// change without a deploy of new code:
//   BOOKING_HOURS     "9-17"   first and last hour of the day (calls start before the last hour)
//   BOOKING_WEEKDAYS  "1-5"    ISO weekdays, 1 = Monday
//   BOOKING_DAYS      "21"     how many days ahead people can book
//   BOOKING_LEAD_HOURS "12"    minimum notice
// Slots sit on a 30-minute grid, so every 15-minute call has a 15-minute gap after it.

const TZ = 'Europe/Prague'
const SLOT_MINUTES = 30
export const CALL_MINUTES = 15

const range = (value: string | undefined, fallback: [number, number]): [number, number] => {
  const m = value?.match(/^\s*(\d{1,2})\s*-\s*(\d{1,2})\s*$/)
  if (!m) return fallback
  const a = Number(m[1]), b = Number(m[2])
  return a < b ? [a, b] : fallback
}
const num = (value: string | undefined, fallback: number) => {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

const config = () => ({
  hours: range(process.env.BOOKING_HOURS, [9, 17]),
  weekdays: range(process.env.BOOKING_WEEKDAYS, [1, 5]),
  days: Math.min(60, num(process.env.BOOKING_DAYS, 21)),
  leadMs: num(process.env.BOOKING_LEAD_HOURS, 12) * 3600_000,
})

/* ---------- Prague time helpers ---------- */

const partsFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

/** Wall-clock parts of an instant in Prague. */
const pragueParts = (ms: number) => {
  const p = Object.fromEntries(partsFmt.formatToParts(ms).map((x) => [x.type, x.value]))
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute }
}

/** The instant at which Prague's clock shows the given wall time. */
const pragueToUtc = (y: number, m: number, d: number, h: number, min: number) => {
  const wall = Date.UTC(y, m - 1, d, h, min)
  let guess = wall
  for (let i = 0; i < 2; i++) {
    const p = pragueParts(guess)
    const shown = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min)
    guess += wall - shown
  }
  return guess
}

const isoDate = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`

/** Czech public holidays for a year, as YYYY-MM-DD. */
const holidays = (y: number) => {
  // Easter Sunday (anonymous Gregorian algorithm)
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1
  const easter = Date.UTC(y, month - 1, day)
  const shift = (days: number) => {
    const t = new Date(easter + days * 86400_000)
    return isoDate(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate())
  }
  const fixed = ['01-01', '05-01', '05-08', '07-05', '07-06', '09-28', '10-28', '11-17', '12-24', '12-25', '12-26']
  return new Set([...fixed.map((md) => `${y}-${md}`), shift(-2), shift(1)])
}

/* ---------- slots ---------- */

export interface Day {
  date: string
  slots: string[]
}

/** Every slot the weekly rule allows from now on, before removing booked ones. */
const candidateSlots = (now = Date.now()) => {
  const { hours, weekdays, days, leadMs } = config()
  const today = pragueParts(now)
  const out: Day[] = []
  for (let i = 0; i <= days; i++) {
    const noon = new Date(Date.UTC(today.y, today.m - 1, today.d + i, 12))
    const y = noon.getUTCFullYear(), m = noon.getUTCMonth() + 1, d = noon.getUTCDate()
    const iso = ((noon.getUTCDay() + 6) % 7) + 1
    const date = isoDate(y, m, d)
    if (iso < weekdays[0] || iso > weekdays[1] || holidays(y).has(date)) continue
    const slots: string[] = []
    for (let t = hours[0] * 60; t + CALL_MINUTES <= hours[1] * 60; t += SLOT_MINUTES) {
      const at = pragueToUtc(y, m, d, Math.floor(t / 60), t % 60)
      if (at - now >= leadMs) slots.push(new Date(at).toISOString())
    }
    if (slots.length) out.push({ date, slots })
  }
  return out
}

export const freeSlots = async (now = Date.now()): Promise<Day[]> => {
  const days = candidateSlots(now)
  if (!days.length) return days
  const first = new Date(days[0].slots[0])
  const last = new Date(new Date(days[days.length - 1].slots.at(-1)!).getTime() + 1)
  const taken = await db
    .select({ startAt: schema.bookings.startAt })
    .from(schema.bookings)
    .where(and(gte(schema.bookings.startAt, first), lt(schema.bookings.startAt, last)))
  const busy = new Set(taken.map((b) => b.startAt.toISOString()))
  return days
    .map((d) => ({ date: d.date, slots: d.slots.filter((s) => !busy.has(s)) }))
    .filter((d) => d.slots.length)
}

/* ---------- booking ---------- */

interface BookingInput {
  start?: unknown
  name?: unknown
  email?: unknown
  phone?: unknown
  channel?: unknown
  topic?: unknown
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

const longFmt = new Intl.DateTimeFormat('cs-CZ', {
  timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
})
export const formatWhen = (d: Date) => longFmt.format(d)

/** iCalendar invite so the call lands in both calendars with one click. */
const icsFor = (b: schema.Booking, forOwner: boolean) => {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const end = new Date(b.startAt.getTime() + CALL_MINUTES * 60_000)
  const line = (s: string) => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
  const how = b.channel === 'video' ? 'Videohovor (odkaz přijde e-mailem)' : `Telefon: ${b.phone}`
  const summary = forOwner ? `Hovor: ${b.name}` : 'Hovor s Denisem Řezníčkem'
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//reznicek.xyz//booking//CS', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${b.id}@reznicek.xyz`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(b.startAt)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${line(summary)}`,
    `DESCRIPTION:${line(`${how}${b.topic ? `\nTéma: ${b.topic}` : ''}`)}`,
    `LOCATION:${line(b.channel === 'video' ? 'Online' : 'Telefon')}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}

export const emailShell = (title: string, body: string) => `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:32px 16px;background:#f6f5f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1f1b16;line-height:1.6">
<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e4dfd7;border-radius:12px;padding:32px">
<h1 style="margin:0 0 16px;font-size:22px;font-weight:600">${title}</h1>${body}
<p style="margin:28px 0 0;padding-top:20px;border-top:1px solid #e4dfd7;font-size:14px;color:#5e554a">Denis Řezníček · <a href="https://reznicek.xyz" style="color:#8a5f00">reznicek.xyz</a> · <a href="tel:+420776523655" style="color:#8a5f00">+420 776 523 655</a></p>
</div></body></html>`

export const row = (label: string, value: string) =>
  `<tr><td style="padding:6px 16px 6px 0;color:#5e554a;font-size:14px;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:6px 0;font-size:15px">${value}</td></tr>`

export class BookingError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

export const createBooking = async (input: BookingInput) => {
  const name = str(input.name, 200)
  const email = str(input.email, 320)
  const phone = str(input.phone, 50)
  const topic = str(input.topic, 1000)
  const channel = input.channel === 'video' ? 'video' : 'phone'
  const start = str(input.start, 40)

  if (!name || !email || !phone || !start) throw new BookingError('Vyplňte prosím jméno, e-mail, telefon a vyberte čas.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BookingError('Neplatný formát e-mailu.')

  const startAt = new Date(start)
  if (Number.isNaN(startAt.getTime())) throw new BookingError('Neplatný čas hovoru.')
  const allowed = candidateSlots().some((d) => d.slots.includes(startAt.toISOString()))
  if (!allowed) throw new BookingError('Tento čas už není k dispozici. Vyberte prosím jiný.', 409)

  let booking: schema.Booking
  try {
    ;[booking] = await db.insert(schema.bookings).values({ startAt, name, email, phone, channel, topic }).returning()
  } catch (err) {
    // unique index on start_at: someone was faster
    if ((err as { code?: string; cause?: { code?: string } })?.code === '23505' ||
        (err as { cause?: { code?: string } })?.cause?.code === '23505') {
      throw new BookingError('Tento čas si právě někdo zarezervoval. Vyberte prosím jiný.', 409)
    }
    throw err
  }

  const when = formatWhen(booking.startAt)
  const how = channel === 'video' ? 'Videohovor, odkaz vám pošlu před hovorem' : `Zavolám vám na ${phone}`
  const attach = (forOwner: boolean) => [{
    filename: 'hovor.ics',
    content: Buffer.from(icsFor(booking, forOwner)).toString('base64'),
    content_type: 'text/calendar; charset=utf-8',
  }]

  try {
    await sendViaResend({
      from: FROM_ADDRESS,
      to: OWNER_ADDRESS,
      reply_to: email,
      subject: `Rezervace hovoru: ${name}, ${when}`,
      html: emailShell('Nová rezervace hovoru', `<table style="border-collapse:collapse">
        ${row('Kdy', esc(when))}${row('Jméno', esc(name))}
        ${row('Telefon', `<a href="tel:${esc(phone)}">${esc(phone)}</a>`)}
        ${row('E-mail', `<a href="mailto:${esc(email)}">${esc(email)}</a>`)}
        ${row('Forma', channel === 'video' ? 'Videohovor' : 'Telefon')}
        ${topic ? row('Téma', esc(topic).replace(/\n/g, '<br>')) : ''}</table>`),
      text: `Nová rezervace hovoru\n\nKdy: ${when}\nJméno: ${name}\nTelefon: ${phone}\nE-mail: ${email}\nForma: ${channel === 'video' ? 'Videohovor' : 'Telefon'}\n${topic ? `Téma: ${topic}\n` : ''}`,
      attachments: attach(true),
    })
    await sendViaResend({
      from: FROM_ADDRESS,
      to: email,
      reply_to: OWNER_ADDRESS,
      subject: `Hovor potvrzen: ${when}`,
      html: emailShell('Hovor je zarezervovaný', `<p style="margin:0 0 16px">Dobrý den ${esc(name)},<br>děkuji, těším se na náš hovor.</p>
        <table style="border-collapse:collapse">${row('Kdy', esc(when))}${row('Délka', `${CALL_MINUTES} minut`)}${row('Jak', esc(how))}</table>
        <p style="margin:16px 0 0;font-size:14px;color:#5e554a">V příloze je pozvánka do kalendáře. Pokud se vám čas nehodí, stačí odpovědět na tento e-mail.</p>`),
      text: `Dobrý den ${name},\n\nděkuji, těším se na náš hovor.\n\nKdy: ${when}\nDélka: ${CALL_MINUTES} minut\nJak: ${how}\n\nV příloze je pozvánka do kalendáře. Pokud se vám čas nehodí, stačí odpovědět na tento e-mail.\n\nDenis Řezníček\nhttps://reznicek.xyz`,
      attachments: attach(false),
    })
  } catch (err) {
    // The slot is saved either way; the owner sees it in the admin panel.
    console.error('Booking email failed:', err)
  }

  return { id: booking.id, start: booking.startAt.toISOString(), when }
}

export const upcomingBookings = () =>
  db.select().from(schema.bookings)
    .where(gte(schema.bookings.startAt, new Date(Date.now() - 24 * 3600_000)))
    .orderBy(asc(schema.bookings.startAt))
