import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { MOCK_TRAINS } from '@/lib/mock-data';
import { CONNECTING_ROUTES_PLAN } from '@/lib/connecting-routes-data';
import { getPnrCommandDetails, SURAT_ECATERING_MEALS } from '@/lib/pnr-command-data';
import {
  STATION_HUB_SERVICES,
  STATION_HUB_STATIONS,
  type StationCode,
} from '@/lib/station-hub-data';
import type { AssistantActionCard } from '@/lib/assistant-types';

const ChatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Please enter a message.').max(600),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1000),
      })
    )
    .optional()
    .default([]),
});

function detectStationCode(lower: string): StationCode {
  if (lower.includes('mumbai') || lower.includes('mmct') || lower.includes('cstm')) return 'MMCT';
  if (lower.includes('agra') || lower.includes('agc')) return 'AGC';
  if (lower.includes('surat') || lower.includes(' st ')) return 'ST';
  return 'NDLS';
}

function resolveTomorrowIso(daysAhead = 1): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

function runLocalRailIntentEngine(rawMessage: string): {
  reply: string;
  cards: AssistantActionCard[];
} {
  const q = rawMessage.trim();
  const lower = q.toLowerCase();

  // 1. PNR Status / Boarding Pass Intent
  const pnrMatch = q.replace(/[-\s]/g, '').match(/\b(\d{10})\b/);
  if (pnrMatch || lower.includes('pnr') || lower.includes('ticket status') || lower.includes('boarding pass')) {
    const rawPnr = pnrMatch ? pnrMatch[1] : '4829104821';
    const details = getPnrCommandDetails(rawPnr);
    return {
      reply: `PNR ${details.formattedPnr} is ${details.status} on ${details.trainNumber} ${details.trainName}. You are allotted Coach ${details.coach}, Berth ${details.berth} (${details.berthType}). Train is running ${details.runningStatus} at ${details.speedKmh} km/h; next halt is ${details.nextHalt} at ${details.nextHaltEta} (${details.platform}).`,
      cards: [
        {
          kind: 'pnr',
          pnr: details.rawPnr,
          formattedPnr: details.formattedPnr,
          status: details.status,
          trainNumber: details.trainNumber,
          trainName: details.trainName,
          routeLabel: `${details.fromCode} → ${details.toCode}`,
          coach: details.coach,
          berth: details.berth,
          berthType: details.berthType,
          nextHalt: details.nextHalt,
          nextHaltEta: details.nextHaltEta,
          platform: details.platform,
          commandHref: `/pnr-command/${details.rawPnr}`,
          passHref: `/pass/${details.rawPnr}`,
        },
      ],
    };
  }

  // 2. E-Catering / Food on Track Intent
  if (
    lower.includes('food') ||
    lower.includes('meal') ||
    lower.includes('catering') ||
    lower.includes('surat') ||
    lower.includes('thali') ||
    lower.includes('biryani') ||
    lower.includes('breakfast') ||
    lower.includes('dinner')
  ) {
    const pnrDetails = getPnrCommandDetails('4829104821');
    return {
      reply: `Here are top-rated IRCTC E-Catering options for delivery straight to Coach ${pnrDetails.coach}, Berth ${pnrDetails.berth} when ${pnrDetails.trainNumber} arrives at Surat (ST) at ${pnrDetails.nextHaltEta} (${pnrDetails.platform}):`,
      cards: [
        {
          kind: 'catering',
          stationCode: 'ST',
          stationName: 'Surat (ST)',
          pnr: pnrDetails.formattedPnr,
          eta: `${pnrDetails.nextHaltEta} • ${pnrDetails.platform}`,
          meals: SURAT_ECATERING_MEALS.map((m) => ({
            id: m.id,
            name: m.name,
            price: m.price,
            vendor: m.vendor,
            rating: m.rating,
          })),
          orderHref: `/pnr-command/${pnrDetails.rawPnr}#ecatering-section`,
        },
      ],
    };
  }

  // 3. Station Hub Lounge / Retiring Room / Cloakroom Intent
  if (
    lower.includes('lounge') ||
    lower.includes('retiring') ||
    lower.includes('cloakroom') ||
    lower.includes('locker') ||
    lower.includes('wheelchair') ||
    lower.includes('station hub')
  ) {
    const stationCode = detectStationCode(lower);
    const station = STATION_HUB_STATIONS.find((s) => s.code === stationCode) ?? STATION_HUB_STATIONS[0];
    const service = lower.includes('retiring')
      ? STATION_HUB_SERVICES[1]
      : lower.includes('cloakroom') || lower.includes('locker') || lower.includes('wheelchair')
        ? STATION_HUB_SERVICES[2]
        : STATION_HUB_SERVICES[0];

    return {
      reply: `${service.title} is available at ${station.name} (${station.code}) — ${service.platformByStation[stationCode]}. Instant PNR-linked confirmation starts at ₹${service.basePrice} ${service.priceUnit}.`,
      cards: [
        {
          kind: 'station_hub',
          stationCode: station.code,
          stationName: station.name,
          serviceTitle: service.title,
          badgeText: service.badgeText,
          priceLabel: `${service.pricePrefix ? `${service.pricePrefix} ` : ''}₹${service.basePrice} ${service.priceUnit}`,
          platformNote: service.platformByStation[stationCode],
          reserveHref: `/station-hub?station=${stationCode}`,
        },
      ],
    };
  }

  // 4. 1-Stop Connecting Routes Intent
  if (
    lower.includes('connect') ||
    lower.includes('1-stop') ||
    lower.includes('one stop') ||
    lower.includes('via ') ||
    lower.includes('vadodara') ||
    lower.includes('no direct')
  ) {
    const rec = CONNECTING_ROUTES_PLAN[0];
    return {
      reply: `Direct train sold out? I found a single-PNR 1-stop connecting journey via ${rec.hubStationName} (${rec.hubStationCode}) with a ${rec.bufferDuration} transfer buffer (${rec.bufferLabelShort}) and ${rec.historicalOnTime}% historical on-time reliability.`,
      cards: [
        {
          kind: 'connecting',
          hubCode: rec.hubStationCode,
          hubName: rec.hubStationName,
          leg1Summary: `${rec.leg1.trainNumber} ${rec.leg1.trainName} (${rec.leg1.departureTime} → ${rec.leg1.arrivalTime})`,
          leg2Summary: `${rec.leg2.trainNumber} ${rec.leg2.trainName} (${rec.leg2.departureTime} → ${rec.leg2.arrivalTime})`,
          bufferDuration: rec.bufferDuration,
          totalDuration: rec.totalDuration,
          totalFare: rec.totalFare,
          routesHref: '/connecting-routes?from=NDLS&to=MMCT',
        },
      ],
    };
  }

  // 5. Live Coach Position & 72-Berth Vacancy Intent
  if (
    lower.includes('coach') ||
    lower.includes('berth') ||
    lower.includes('vacan') ||
    lower.includes('seat map') ||
    /\bb[1-8]\b/i.test(lower)
  ) {
    const coachMatch = q.match(/\b(b[1-8])\b/i);
    const coach = coachMatch ? coachMatch[1].toUpperCase() : 'B4';
    return {
      reply: `Coach ${coach} on 12952 Mumbai Rajdhani is positioned 8th from the engine (near Platform 4 foot-overbridge). Live chart shows 8 vacant berths in ${coach} across the NDLS → MMCT corridor.`,
      cards: [
        {
          kind: 'vacancy',
          trainNumber: '12952',
          trainName: 'MUMBAI RAJDHANI',
          coach,
          vacantCount: 8,
          totalBerths: 72,
          platformNote: 'Coach position: 8th from Engine • Platform 4',
          vacancyHref: `/vacancy?train=12952&coach=${coach}`,
        },
      ],
    };
  }

  // 6. Train Search Intent ("Trains to Delhi tomorrow morning", "Mumbai to Delhi 3A", "Tatkal", etc.)
  const toDelhi = lower.includes('to delhi') || lower.includes('to ndls');
  const toAgra = lower.includes('agra') || lower.includes('agc');
  const isMorning = lower.includes('morning') || lower.includes('early');
  const isTatkal = lower.includes('tatkal') || lower.includes('tq');
  const dateIso = resolveTomorrowIso(lower.includes('today') ? 0 : 1);
  const quota = isTatkal ? 'Tatkal' : 'General';

  if (toAgra) {
    const agraTrain = MOCK_TRAINS.find((t) => t.number === '12002') ?? MOCK_TRAINS[2];
    const cls = agraTrain.classes[0];
    return {
      reply: `Here is the fastest morning connection to Agra Cantt (AGC) on ${dateIso}:`,
      cards: [
        {
          kind: 'trains',
          title: 'New Delhi (NDLS) → Agra Cantt (AGC)',
          subtitle: `${dateIso} • ${quota} Quota`,
          trains: [
            {
              trainNumber: agraTrain.number,
              trainName: agraTrain.name,
              fromCode: 'NDLS',
              toCode: 'AGC',
              departureTime: agraTrain.departureTime,
              arrivalTime: agraTrain.arrivalTime,
              duration: agraTrain.duration,
              classCode: cls.code,
              availabilityLabel: `${cls.status} ${cls.count}`,
              price: cls.price,
              bookHref: `/booking?train=${agraTrain.number}&from=NDLS&to=AGC&date=${dateIso}&class=${cls.code}&quota=${quota}`,
            },
          ],
        },
      ],
    };
  }

  if (toDelhi) {
    const candidates = isMorning
      ? [
          {
            trainNumber: '20902',
            trainName: 'TEJAS SHATABDI EXP',
            fromCode: 'MMCT',
            toCode: 'NDLS',
            departureTime: '06:15',
            arrivalTime: '22:45',
            duration: '16h 30m',
            classCode: 'CC',
            availabilityLabel: 'AVL 34',
            price: 2180,
          },
          {
            trainNumber: '12951',
            trainName: 'MUMBAI RAJDHANI',
            fromCode: 'MMCT',
            toCode: 'NDLS',
            departureTime: '17:00',
            arrivalTime: '08:30',
            duration: '15h 30m',
            classCode: '3A',
            availabilityLabel: 'AVL 42',
            price: 2150,
          },
          {
            trainNumber: '22436',
            trainName: 'VANDE BHARAT EXP',
            fromCode: 'MMCT',
            toCode: 'NDLS',
            departureTime: '07:20',
            arrivalTime: '22:10',
            duration: '14h 50m',
            classCode: '3A',
            availabilityLabel: 'AVL 28',
            price: 2240,
          },
        ]
      : [
          {
            trainNumber: '12951',
            trainName: 'MUMBAI RAJDHANI',
            fromCode: 'MMCT',
            toCode: 'NDLS',
            departureTime: '17:00',
            arrivalTime: '08:30',
            duration: '15h 30m',
            classCode: '3A',
            availabilityLabel: 'AVL 42',
            price: 2150,
          },
          {
            trainNumber: '12953',
            trainName: 'AUGUST KRANTI RAJDHANI',
            fromCode: 'MMCT',
            toCode: 'NDLS',
            departureTime: '17:15',
            arrivalTime: '09:55',
            duration: '16h 40m',
            classCode: '3A',
            availabilityLabel: 'AVL 15',
            price: 2100,
          },
        ];

    return {
      reply: `Found ${candidates.length} fast ${isMorning ? 'morning & express ' : ''}trains from Mumbai Central (MMCT) to New Delhi (NDLS) for ${dateIso}:`,
      cards: [
        {
          kind: 'trains',
          title: 'Mumbai Central (MMCT) → New Delhi (NDLS)',
          subtitle: `${dateIso} • ${quota} Quota`,
          trains: candidates.map((c) => ({
            ...c,
            bookHref: `/booking?train=${c.trainNumber}&from=${c.fromCode}&to=${c.toCode}&date=${dateIso}&class=${c.classCode}&quota=${quota}`,
          })),
        },
      ],
    };
  }

  if (
    lower.includes('train') ||
    lower.includes('book') ||
    lower.includes('mumbai') ||
    lower.includes('delhi') ||
    lower.includes('tatkal') ||
    lower.includes('rajdhani') ||
    lower.includes('vande')
  ) {
    const selectedTrains = isMorning
      ? MOCK_TRAINS.filter((t) => t.departureTime.startsWith('06') || t.number === '12952').slice(0, 3)
      : MOCK_TRAINS.slice(0, 3);

    return {
      reply: `Here are the top ${quota} options for New Delhi (NDLS) → Mumbai Central (MMCT) on ${dateIso} with instant berth selection:`,
      cards: [
        {
          kind: 'trains',
          title: 'New Delhi (NDLS) → Mumbai Central (MMCT)',
          subtitle: `${dateIso} • ${quota} Quota`,
          trains: selectedTrains.map((t) => {
            const cls = t.classes[0];
            return {
              trainNumber: t.number,
              trainName: t.name,
              fromCode: t.departureStationCode,
              toCode: t.arrivalStationCode,
              departureTime: t.departureTime,
              arrivalTime: t.arrivalTime,
              duration: t.duration,
              classCode: cls.code,
              availabilityLabel: `${cls.status} ${cls.count}`,
              price: cls.price,
              bookHref: `/booking?train=${t.number}&from=${t.departureStationCode}&to=${t.arrivalStationCode}&date=${dateIso}&class=${cls.code}&quota=${quota}`,
            };
          }),
        },
      ],
    };
  }

  // 7. Helpful overview fallback
  const defaultPnr = getPnrCommandDetails('4829104821');
  return {
    reply:
      'I can search trains, check 10-digit PNR status, inspect live Coach B4 berth vacancies, find 1-stop connecting routes, order e-catering at Surat, or reserve an NDLS Executive Lounge. Here is your active trip shortcut:',
    cards: [
      {
        kind: 'pnr',
        pnr: defaultPnr.rawPnr,
        formattedPnr: defaultPnr.formattedPnr,
        status: defaultPnr.status,
        trainNumber: defaultPnr.trainNumber,
        trainName: defaultPnr.trainName,
        routeLabel: `${defaultPnr.fromCode} → ${defaultPnr.toCode}`,
        coach: defaultPnr.coach,
        berth: defaultPnr.berth,
        berthType: defaultPnr.berthType,
        nextHalt: defaultPnr.nextHalt,
        nextHaltEta: defaultPnr.nextHaltEta,
        platform: defaultPnr.platform,
        commandHref: `/pnr-command/${defaultPnr.rawPnr}`,
        passHref: `/pass/${defaultPnr.rawPnr}`,
      },
    ],
  };
}

async function tryEnhanceReplyWithGemini(
  userMessage: string,
  localReply: string,
  cards: AssistantActionCard[]
): Promise<{ text: string; enhanced: boolean }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { text: localReply, enhanced: false };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `You are IRCTC NextGen AI Rail Assistant. Keep replies under 2 concise, warm sentences using only the verified rail facts below (do not invent train numbers, PNRs, or prices).\nUser question: ${userMessage}\nVerified facts: ${localReply}\nStructured cards attached: ${JSON.stringify(cards)}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 140,
          },
        }),
      }
    );

    if (!res.ok) {
      return { text: localReply, enhanced: false };
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const generated = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!generated) {
      return { text: localReply, enhanced: false };
    }
    return { text: generated, enhanced: true };
  } catch {
    return { text: localReply, enhanced: false };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid chat payload.' },
      { status: 400 }
    );
  }

  const localResult = runLocalRailIntentEngine(parsed.data.message);
  const { text, enhanced } = await tryEnhanceReplyWithGemini(
    parsed.data.message,
    localResult.reply,
    localResult.cards
  );

  return NextResponse.json({
    ok: true,
    reply: text,
    cards: localResult.cards,
    engine: enhanced ? 'gemini-enhanced' : 'local-rail-intent',
    timestamp: new Date().toISOString(),
  });
}
