import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { google, calendar_v3 } from "googleapis";
import { authOptions } from "../../../../lib/auth";
import { ExtractedEvent } from "../../../../lib/types";

const fingerprint = (event: ExtractedEvent) => {
  return `${event.start}-${event.end}-${event.title}-${event.location ?? ""}`;
};

const listExisting = async (
  calendar: calendar_v3.Calendar,
  timeMin: string,
  timeMax: string,
  timezone: string
) => {
  const res = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    timeZone: timezone,
    privateExtendedProperty: undefined,
    singleEvents: true,
    maxResults: 2500,
  });
  return res.data.items || [];
};

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await request.json();
  const events: ExtractedEvent[] = body.events;
  const timezone: string = body.timezone || "UTC";

  if (!Array.isArray(events) || events.length === 0) {
    return NextResponse.json({ error: "Aucun événement à insérer" }, { status: 400 });
  }

  try {
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: session.accessToken });
    const calendar = google.calendar({ version: "v3", auth: oauth2Client });

    const sorted = [...events].sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
    const timeMin = sorted[0].start;
    const timeMax = sorted[sorted.length - 1].end;

    const existing = await listExisting(calendar, timeMin, timeMax, timezone);
    const existingFingerprints = new Set(
      existing
        .map((evt) => evt.extendedProperties?.private?.fingerprint)
        .filter((fp): fp is string => Boolean(fp))
    );

    const operations: Array<Promise<calendar_v3.Schema$Event>> = [];

    for (const event of events) {
      const fp = fingerprint(event);
      if (existingFingerprints.has(fp)) continue;

      operations.push(
        calendar.events.insert({
          calendarId: "primary",
          requestBody: {
            summary: event.title,
            description: event.description,
            location: event.location,
            start: { dateTime: event.start, timeZone: timezone },
            end: { dateTime: event.end, timeZone: timezone },
            extendedProperties: { private: { fingerprint: fp } },
          },
        }) as unknown as Promise<calendar_v3.Schema$Event>
      );
    }

    await Promise.all(operations);
    return NextResponse.json({ inserted: operations.length });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Erreur lors de l'insertion dans Calendar" }, { status: 500 });
  }
}
