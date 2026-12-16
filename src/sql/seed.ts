/**
 * IRCTC NextGen — Idempotent Database Seeder (Stage 0)
 *
 * Run inside ./irctc-app/ with:
 *   npx tsx src/sql/seed.ts
 * (or after setting DATABASE_URL in .env.local)
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Pool } from "pg";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function hashPassword(password: string): string {
  const salt = "irctc_nextgen_dev_salt_v1";
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

function getBerthType(berthNum: number): "LB" | "MB" | "UB" | "SL" | "SU" {
  const rem = berthNum % 8;
  if (rem === 1 || rem === 4) return "LB";
  if (rem === 2 || rem === 5) return "MB";
  if (rem === 3 || rem === 6) return "UB";
  if (rem === 7) return "SL";
  return "SU";
}

function getDefaultJourneyDate(offsetDays = 1): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

async function main() {
  loadEnvLocal();
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error(
      "Missing DATABASE_URL. Set DATABASE_URL in your shell or ./irctc-app/.env.local before running seed.ts."
    );
    process.exit(1);
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  try {
    console.log("1/8 Applying schema.sql...");
    const schemaPath = path.resolve(process.cwd(), "src/sql/schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await client.query(schemaSql);

    await client.query("BEGIN");

    // 1. Stations
    console.log("2/8 Seeding stations...");
    const stations = [
      ["NDLS", "New Delhi Railway Station", "New Delhi", "Delhi", "NR", 16],
      ["MMCT", "Mumbai Central", "Mumbai", "Maharashtra", "WR", 9],
      ["ADI", "Ahmedabad Junction", "Ahmedabad", "Gujarat", "WR", 12],
      ["BRC", "Vadodara Junction", "Vadodara", "Gujarat", "WR", 7],
      ["AGC", "Agra Cantt", "Agra", "Uttar Pradesh", "NCR", 6],
      ["ST", "Surat", "Surat", "Gujarat", "WR", 4],
      ["KOTA", "Kota Junction", "Kota", "Rajasthan", "WCR", 6],
      ["RTM", "Ratlam Junction", "Ratlam", "Madhya Pradesh", "WR", 7],
      ["VGLJ", "Virangana Lakshmibai Jhansi", "Jhansi", "Uttar Pradesh", "NCR", 8],
      ["BPL", "Bhopal Junction", "Bhopal", "Madhya Pradesh", "WCR", 6],
    ];

    for (const st of stations) {
      await client.query(
        `INSERT INTO stations (code, name, city, state, zone, platforms_count)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (code) DO UPDATE SET
           name = EXCLUDED.name,
           city = EXCLUDED.city,
           state = EXCLUDED.state`,
        st
      );
    }

    // 2. Demo User & Saved Passengers
    console.log("3/8 Seeding demo user & saved passengers...");
    const demoUserId = "user_rohan_1";
    await client.query(
      `INSERT INTO users (id, irctc_id, email, phone, full_name, password_hash, role)
       VALUES ($1, $2, $3, $4, $5, $6, 'passenger')
       ON CONFLICT (id) DO NOTHING`,
      [
        demoUserId,
        "ROHAN_K94",
        "rohan.kapoor@irctc-nextgen.in",
        "+919820012345",
        "Rohan Kapoor",
        hashPassword("Tatkal@2026"),
      ]
    );

    const savedPassengers = [
      ["p1", demoUserId, "Rohan Kapoor", 32, "M", "Self", "Lower Berth (LB)", "Aadhaar", "4821", JSON.stringify(["Priority Seat"]), true],
      ["p2", demoUserId, "Ananya Kapoor", 29, "F", "Wife", "Side Lower (SL)", "Aadhaar", "9104", JSON.stringify(["Window Pref"]), true],
      ["p3", demoUserId, "Suresh Kapoor", 61, "M", "Senior", "Lower Berth (LB)", "Passport", "7732", JSON.stringify(["Senior Citizen"]), false],
      ["p4", demoUserId, "Meena Kapoor", 58, "F", "Senior", "Lower Berth (LB)", "Aadhaar", "6619", JSON.stringify(["Senior Citizen"]), false],
    ];

    for (const p of savedPassengers) {
      await client.query(
        `INSERT INTO saved_passengers
         (id, user_id, name, age, gender, relation, berth_preference, id_type, id_last4, tags, is_default)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11)
         ON CONFLICT (id) DO NOTHING`,
        p
      );
    }

    // 3. Trains, Stops & Classes
    console.log("4/8 Seeding trains, stops, and class quotas...");
    const trains = [
      [
        "t_12952",
        "12952",
        "MUMBAI RAJDHANI",
        "Superfast Express",
        "RAJDHANI",
        "Runs Daily",
        "NDLS",
        "16:55",
        "MMCT",
        "08:35",
        "+1 Day",
        "15h 40m",
        5,
        4.9,
        12410,
        JSON.stringify(["Free Cancellation", "Pantry Car", "E-Catering", "Bio-Toilets", "Linen Included"]),
        JSON.stringify(["ENG", "SLR", "B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8", "PC", "A1", "A2", "H1"]),
      ],
      [
        "t_22436",
        "22436",
        "VANDE BHARAT EXP",
        "Vande Bharat Express",
        "VANDE BHARAT",
        "Except Wednesday",
        "NDLS",
        "06:00",
        "AGC",
        "07:45",
        "",
        "1h 45m",
        0,
        4.9,
        8230,
        JSON.stringify(["Onboard Catering", "High-Speed", "Executive Comfort", "Free Wi-Fi"]),
        JSON.stringify(["DTC", "C1", "C2", "C3", "E1", "E2", "C4", "C5", "DTC"]),
      ],
      [
        "t_12002",
        "12002",
        "BHOPAL SHATABDI",
        "Shatabdi Express",
        "SHATABDI",
        "Runs Daily",
        "NDLS",
        "06:00",
        "BPL",
        "14:25",
        "",
        "8h 25m",
        4,
        4.8,
        5400,
        JSON.stringify(["Executive Seating", "Breakfast Included", "Wi-Fi"]),
        JSON.stringify(["ENG", "SLR", "C1", "C2", "C3", "E1", "C4", "C5"]),
      ],
      [
        "t_12954",
        "12954",
        "AUGUST KRANTI RAJDHANI",
        "Superfast Express",
        "RAJDHANI",
        "Runs Daily",
        "NDLS",
        "17:15",
        "MMCT",
        "09:55",
        "+1 Day",
        "16h 40m",
        6,
        4.7,
        9100,
        JSON.stringify(["Pantry Car", "E-Catering", "Free Wi-Fi"]),
        JSON.stringify(["ENG", "SLR", "B1", "B2", "B3", "B4", "B5", "A1", "H1"]),
      ],
      [
        "t_12904",
        "12904",
        "GOLDEN TEMPLE MAIL",
        "Superfast Mail",
        "SUPERFAST",
        "Runs Daily",
        "KOTA",
        "12:40",
        "MMCT",
        "05:55",
        "+1 Day",
        "17h 15m",
        7,
        4.6,
        6420,
        JSON.stringify(["Pantry Car", "E-Catering", "Bio-Toilets"]),
        JSON.stringify(["ENG", "SLR", "S1", "S2", "B1", "B2", "B3", "A1"]),
      ],
    ];

    for (const tr of trains) {
      await client.query(
        `INSERT INTO trains (
           id, number, name, type, type_tag, runs_on,
           dep_station_code, dep_time, arr_station_code, arr_time, arr_time_note,
           duration, stops_count, rating, reviews_count, amenities, coach_composition
         )
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16::jsonb,$17::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           amenities = EXCLUDED.amenities,
           coach_composition = EXCLUDED.coach_composition`,
        tr
      );
    }

    const rajdhaniStops = [
      ["t_12952", "NDLS", 1, null, "16:55", 0, 1, 0, "PF 4"],
      ["t_12952", "KOTA", 2, "21:30", "21:40", 10, 1, 465, "PF 1"],
      ["t_12952", "RTM", 3, "00:42", "00:45", 3, 2, 732, "PF 2"],
      ["t_12952", "BRC", 4, "03:41", "03:51", 10, 2, 993, "PF 1"],
      ["t_12952", "ST", 5, "05:13", "05:18", 5, 2, 1122, "PF 1"],
      ["t_12952", "MMCT", 6, "08:35", null, 0, 2, 1386, "PF 3"],
    ];

    for (const stop of rajdhaniStops) {
      await client.query(
        `INSERT INTO train_stops
         (train_id, station_code, stop_order, arrival_time, departure_time, halt_minutes, day_number, distance_km, platform)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (train_id, stop_order) DO NOTHING`,
        stop
      );
    }

    const trainClasses = [
      ["t_12952", "3A", "AC 3 Tier", "GN", "AVL", 42, 2150, 0, 98],
      ["t_12952", "3A", "AC 3 Tier", "TQ", "AVL", 28, 2550, 400, 99],
      ["t_12952", "2A", "AC 2 Tier", "GN", "RAC", 8, 3040, 0, 92],
      ["t_12952", "2A", "AC 2 Tier", "TQ", "AVL", 14, 3540, 500, 96],
      ["t_12952", "1A", "AC First Class", "GN", "WL", 4, 4250, 0, 84],
      ["t_22436", "CC", "AC Chair Car", "GN", "AVL", 56, 750, 0, 99],
      ["t_22436", "EC", "Executive Chair", "GN", "AVL", 12, 1450, 0, 96],
      ["t_12002", "CC", "AC Chair Car", "GN", "AVL", 48, 1290, 0, 97],
      ["t_12002", "EC", "Executive Chair", "GN", "AVL", 10, 2340, 0, 93],
      ["t_12954", "3A", "AC 3 Tier", "GN", "AVL", 15, 2100, 0, 95],
      ["t_12954", "3A", "AC 3 Tier", "TQ", "AVL", 18, 2500, 400, 97],
      ["t_12954", "2A", "AC 2 Tier", "GN", "RAC", 4, 2980, 0, 88],
      ["t_12904", "3A", "AC 3 Tier", "GN", "AVL", 21, 1520, 0, 96],
    ];

    for (const tc of trainClasses) {
      await client.query(
        `INSERT INTO train_classes
         (train_id, code, name, quota, status, count, price, tatkal_surcharge, confirm_probability)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (train_id, code, quota) DO NOTHING`,
        tc
      );
    }

    // 4. 72-Berth Coach Inventory for B1–B8 on Mumbai Rajdhani (tomorrow + day after)
    console.log("5/8 Seeding 72-berth coach inventory (B1–B8) for GN & TQ...");
    const tomorrow = getDefaultJourneyDate(1);
    const b4Vacant = new Set([19, 20, 24, 30, 41, 47, 54, 60]);
    const b4Partial = new Set([5, 14, 18, 22, 27, 33, 40, 42, 48, 56, 63, 65, 70, 72]);

    const coaches = ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "B8"];
    for (const coach of coaches) {
      const isTatkalCoach = coach === "B7" || coach === "B8";
      const quota = isTatkalCoach ? "TQ" : "GN";
      const basePrice = isTatkalCoach ? 2550 : 2150;

      for (let berth = 1; berth <= 72; berth++) {
        const berthType = getBerthType(berth);
        let status: "AVAILABLE" | "PARTIAL" | "BOOKED" = "BOOKED";
        let segFrom = "NDLS";
        let segTo = "MMCT";
        let price = basePrice;

        if (isTatkalCoach) {
          // Keep 40 Tatkal berths available in B7/B8 for concurrent k6 testing
          status = berth <= 20 ? "AVAILABLE" : "BOOKED";
        } else if (coach === "B4") {
          if (b4Vacant.has(berth)) {
            status = "AVAILABLE";
            segFrom = "BRC";
            segTo = "MMCT";
            price = 1140;
          } else if (b4Partial.has(berth)) {
            status = "PARTIAL";
            segFrom = "NDLS";
            segTo = "BRC";
            price = 980;
          }
        } else if (berth % 13 === 0) {
          status = "AVAILABLE";
        } else if (berth % 19 === 0) {
          status = "PARTIAL";
          segFrom = "NDLS";
          segTo = "BRC";
          price = 980;
        }

        await client.query(
          `INSERT INTO seat_inventory
           (train_id, journey_date, class_code, coach, berth_number, berth_type, quota, status, segment_from, segment_to, price)
           VALUES ('t_12952', $1::date, '3A', $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (train_id, journey_date, coach, berth_number) DO NOTHING`,
          [tomorrow, coach, berth, berthType, quota, status, segFrom, segTo, price]
        );
      }
    }

    // 5. Waitlist Counters & Sample PNR (Confirmed + FIFO Waitlist)
    console.log("6/8 Seeding waitlist counters & sample PNRs...");
    await client.query(
      `INSERT INTO waitlist_counters (train_id, journey_date, class_code, quota, next_wl_number, next_rac_number)
       VALUES
         ('t_12952', $1::date, '3A', 'GN', 3, 1),
         ('t_12952', $1::date, '3A', 'TQ', 1, 1)
       ON CONFLICT (train_id, journey_date, class_code, quota) DO NOTHING`,
      [tomorrow]
    );

    const sampleBookingId = "bkg_4829104821";
    await client.query(
      `INSERT INTO bookings
       (id, pnr, user_id, train_id, journey_date, from_station, to_station, class_code, quota, booking_status, payment_status, total_fare, insurance_opted)
       VALUES ($1, '4829104821', $2, 't_12952', $3::date, 'NDLS', 'MMCT', '3A', 'GN', 'CONFIRMED', 'PAID', 2150.00, false)
       ON CONFLICT (id) DO NOTHING`,
      [sampleBookingId, demoUserId, tomorrow]
    );

    await client.query(
      `INSERT INTO booking_passengers
       (id, booking_id, name, age, gender, berth_preference, booking_status, current_status, coach, berth_number, berth_type, fare)
       VALUES ('bp_demo_1', $1, 'Rohan Kapoor', 32, 'M', 'Side Lower (SL)', 'CNF', 'CNF', 'B4', 31, 'SL', 2150.00)
       ON CONFLICT (id) DO NOTHING`,
      [sampleBookingId]
    );

    // Sample WL #1 and WL #2 bookings so FIFO auto-promotion can be verified immediately
    const wlBooking1 = "bkg_wl_1001";
    const wlBooking2 = "bkg_wl_1002";
    await client.query(
      `INSERT INTO bookings
       (id, pnr, user_id, train_id, journey_date, from_station, to_station, class_code, quota, booking_status, payment_status, total_fare, insurance_opted)
       VALUES
         ($1, '4829105001', $3, 't_12952', $4::date, 'NDLS', 'MMCT', '3A', 'GN', 'CONFIRMED', 'PAID', 2150.00, false),
         ($2, '4829105002', $3, 't_12952', $4::date, 'NDLS', 'MMCT', '3A', 'GN', 'CONFIRMED', 'PAID', 2150.00, false)
       ON CONFLICT (id) DO NOTHING`,
      [wlBooking1, wlBooking2, demoUserId, tomorrow]
    );

    await client.query(
      `INSERT INTO booking_passengers
       (id, booking_id, name, age, gender, berth_preference, booking_status, current_status, wl_number, fare)
       VALUES
         ('bp_wl_1', $1, 'Aarav Mehta', 28, 'M', 'Lower Berth (LB)', 'WL', 'WL', 1, 2150.00),
         ('bp_wl_2', $2, 'Priya Nair', 31, 'F', 'Side Lower (SL)', 'WL', 'WL', 2, 2150.00)
       ON CONFLICT (id) DO NOTHING`,
      [wlBooking1, wlBooking2]
    );

    // 6. Connecting Routes
    console.log("7/8 Seeding 1-stop connecting routes...");
    const connectingRoutes = [
      ["route_agc_1", "NDLS", "AGC", "MMCT", "t_22436", "t_12952", "1h 15m", "PF 2 to PF 3", 96, "16h 15m", "1,375 km", 2890, true],
      ["route_kota_2", "NDLS", "KOTA", "MMCT", "t_12954", "t_12904", "1h 30m", "PF 1 to PF 2", 94, "17h 40m", "1,390 km", 2640, false],
    ];

    for (const cr of connectingRoutes) {
      await client.query(
        `INSERT INTO connecting_routes
         (id, from_station, hub_station_code, to_station, leg1_train_id, leg2_train_id, buffer_duration, buffer_platform_note, historical_on_time, total_duration, total_distance, total_fare, is_recommended)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (id) DO NOTHING`,
        cr
      );
    }

    // 7. E-Catering & Station Hub Services
    console.log("8/8 Seeding E-Catering & Station Hub services...");
    const cateringItems = [
      [
        "food_1",
        "ST",
        "Surati Special Thali",
        "Surat Local Kitchen",
        "Fresh Gujarati Rotli, Paneer Sabzi, Dal Fry, Jeera Rice, Khaman Dhokla & Gulab Jamun.",
        195,
        4.8,
        "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
        true,
        true,
      ],
      [
        "food_2",
        "ST",
        "Premium Paneer Biryani Combo",
        "IRCTC Express",
        "Fragrant Basmati Rice cooked with spiced Paneer cubes, Boondi Raita & Salad.",
        170,
        4.7,
        "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
        true,
        true,
      ],
      [
        "food_3",
        "ST",
        "Traditional Surat Locho & Chai",
        "Surat Heritage",
        "Steaming hot butter Locho topped with green chutney, sev, and a kulhad of Masala Tea.",
        95,
        4.9,
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
        true,
        false,
      ],
    ];

    for (const item of cateringItems) {
      await client.query(
        `INSERT INTO ecatering_items
         (id, station_code, name, vendor, description, price, rating, image_url, is_veg, is_popular)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (id) DO NOTHING`,
        item
      );
    }

    const hubServices = [
      [
        "lou_1",
        "NDLS",
        "LOUNGE",
        "Executive Lounge Access",
        "Platform 1 & 16 · Paharganj Concourse",
        299,
        "for 2 hrs",
        "MOST POPULAR",
        JSON.stringify(["High-Speed Wi-Fi", "Hot Buffet & Refreshments", "Shower & Washroom Access", "Recliner & AC Seating"]),
        24,
      ],
      [
        "lou_2",
        "NDLS",
        "RETIRING_ROOM",
        "AC Retiring Room Suite",
        "Concourse 1st Floor · Ajmeri Gate",
        1200,
        "for 12 hrs",
        "PREMIUM COMFORT",
        JSON.stringify(["Private Bed & Fresh Linens", "Attached Bath & Toiletries", "LED TV & Study Desk", "24x7 Room Service"]),
        8,
      ],
      [
        "lou_3",
        "NDLS",
        "CLOAKROOM",
        "Digital Cloakroom & E-Wheelchair Assist",
        "All Platforms · Smart RFID Lockers",
        50,
        "for 12 hrs",
        "TRANSIT ASSISTANCE",
        JSON.stringify(["Smart RFID Digital Lockers", "Verified Luggage Storage", "Pre-booked E-Wheelchair", "Dedicated Porter Assist"]),
        60,
      ],
    ];

    for (const svc of hubServices) {
      await client.query(
        `INSERT INTO station_hub_services
         (id, station_code, category, title, subtitle, price, price_unit, tag, features, available_units)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10)
         ON CONFLICT (id) DO NOTHING`,
        svc
      );
    }

    await client.query("COMMIT");
    console.log("Seed completed successfully.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Seed failed:", err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
