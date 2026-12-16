-- ============================================================================
-- IRCTC NextGen — Production PostgreSQL Schema (Stage 0)
-- Supports:
--   1. Silent JWT + HttpOnly Refresh Token Rotation (family_id reuse detection)
--   2. Race-condition-free Tatkal Engine (FOR UPDATE SKIP LOCKED + 8-min locks)
--   3. Idempotent Payment Webhooks (webhook_events deduplication)
--   4. Immutable FIFO Waitlist Counters & Atomic Passenger Cancellation
--   5. Live 72-Berth Vacancy, 1-Stop Connecting Routes, E-Catering & Station Hub
-- ============================================================================

-- 1. Authentication & Session Continuity (Never Drop Mid-Tatkal)
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  irctc_id VARCHAR(32) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20),
  full_name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'passenger',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(128) NOT NULL UNIQUE,
  family_id VARCHAR(36) NOT NULL,
  user_agent VARCHAR(255),
  ip_address VARCHAR(64),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  replaced_by_id VARCHAR(36),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_family ON refresh_tokens(family_id);

-- 2. Railway Network Master Tables
CREATE TABLE IF NOT EXISTS stations (
  code VARCHAR(10) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  zone VARCHAR(20) NOT NULL DEFAULT 'NR',
  platforms_count INT NOT NULL DEFAULT 8
);

CREATE TABLE IF NOT EXISTS trains (
  id VARCHAR(36) PRIMARY KEY,
  number VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  type VARCHAR(60) NOT NULL,
  type_tag VARCHAR(40) NOT NULL,
  runs_on VARCHAR(100) NOT NULL,
  dep_station_code VARCHAR(10) NOT NULL REFERENCES stations(code),
  dep_time VARCHAR(10) NOT NULL,
  arr_station_code VARCHAR(10) NOT NULL REFERENCES stations(code),
  arr_time VARCHAR(10) NOT NULL,
  arr_time_note VARCHAR(40) DEFAULT '',
  duration VARCHAR(20) NOT NULL,
  stops_count INT NOT NULL DEFAULT 0,
  rating NUMERIC(3, 1) NOT NULL DEFAULT 4.8,
  reviews_count INT NOT NULL DEFAULT 1000,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  coach_composition JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS train_stops (
  id SERIAL PRIMARY KEY,
  train_id VARCHAR(36) NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
  station_code VARCHAR(10) NOT NULL REFERENCES stations(code),
  stop_order INT NOT NULL,
  arrival_time VARCHAR(10),
  departure_time VARCHAR(10),
  halt_minutes INT NOT NULL DEFAULT 0,
  day_number INT NOT NULL DEFAULT 1,
  distance_km INT NOT NULL DEFAULT 0,
  platform VARCHAR(16) NOT NULL DEFAULT 'PF 1',
  UNIQUE (train_id, stop_order)
);

CREATE TABLE IF NOT EXISTS train_classes (
  id SERIAL PRIMARY KEY,
  train_id VARCHAR(36) NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
  code VARCHAR(10) NOT NULL,
  name VARCHAR(60) NOT NULL,
  quota VARCHAR(10) NOT NULL DEFAULT 'GN', -- GN, TQ, PT, LD
  status VARCHAR(10) NOT NULL DEFAULT 'AVL', -- AVL, RAC, WL
  count INT NOT NULL DEFAULT 0,
  price NUMERIC(10, 2) NOT NULL,
  tatkal_surcharge NUMERIC(10, 2) NOT NULL DEFAULT 0,
  confirm_probability INT NOT NULL DEFAULT 95,
  UNIQUE (train_id, code, quota)
);

-- 3. Race-Condition-Free Seat Inventory (72-Berth Coach Level + 8-Min Locks)
CREATE TABLE IF NOT EXISTS seat_inventory (
  id SERIAL PRIMARY KEY,
  train_id VARCHAR(36) NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
  journey_date DATE NOT NULL,
  class_code VARCHAR(10) NOT NULL,
  coach VARCHAR(10) NOT NULL,
  berth_number INT NOT NULL,
  berth_type VARCHAR(10) NOT NULL, -- LB, MB, UB, SL, SU, WS, MS, AS
  quota VARCHAR(10) NOT NULL DEFAULT 'GN', -- GN | TQ
  status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE | LOCKED | BOOKED | PARTIAL
  segment_from VARCHAR(10) REFERENCES stations(code),
  segment_to VARCHAR(10) REFERENCES stations(code),
  price NUMERIC(10, 2) NOT NULL,
  locked_by_user_id VARCHAR(36) REFERENCES users(id),
  lock_token VARCHAR(64),
  lock_expires_at TIMESTAMPTZ,
  booking_id VARCHAR(36),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (train_id, journey_date, coach, berth_number)
);

-- Fast partial index for Tatkal FOR UPDATE SKIP LOCKED allocation
CREATE INDEX IF NOT EXISTS idx_seat_inventory_available
  ON seat_inventory(train_id, journey_date, class_code, quota, status)
  WHERE status IN ('AVAILABLE', 'LOCKED');

-- Fast index for the 30-second grace buffer lock expiry sweeper
CREATE INDEX IF NOT EXISTS idx_seat_inventory_lock_expiry
  ON seat_inventory(lock_expires_at)
  WHERE status = 'LOCKED';

-- 4. Immutable FIFO Waitlist Counters
CREATE TABLE IF NOT EXISTS waitlist_counters (
  id SERIAL PRIMARY KEY,
  train_id VARCHAR(36) NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
  journey_date DATE NOT NULL,
  class_code VARCHAR(10) NOT NULL,
  quota VARCHAR(10) NOT NULL DEFAULT 'GN',
  next_wl_number INT NOT NULL DEFAULT 1,
  next_rac_number INT NOT NULL DEFAULT 1,
  UNIQUE (train_id, journey_date, class_code, quota)
);

-- 5. Saved Passengers (1-Click Tatkal Master List)
CREATE TABLE IF NOT EXISTS saved_passengers (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  age INT NOT NULL CHECK (age >= 1 AND age <= 120),
  gender VARCHAR(5) NOT NULL CHECK (gender IN ('M', 'F', 'O')),
  relation VARCHAR(50),
  berth_preference VARCHAR(30) NOT NULL DEFAULT 'No Preference',
  id_type VARCHAR(30) DEFAULT 'Aadhaar',
  id_last4 VARCHAR(4),
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_saved_passengers_user ON saved_passengers(user_id);

-- 6. Bookings & Atomic Passenger-Level Records (Zero Pre-Checked Add-ons)
CREATE TABLE IF NOT EXISTS bookings (
  id VARCHAR(36) PRIMARY KEY,
  pnr VARCHAR(16) NOT NULL UNIQUE,
  user_id VARCHAR(36) NOT NULL REFERENCES users(id),
  train_id VARCHAR(36) NOT NULL REFERENCES trains(id),
  connecting_route_id VARCHAR(36),
  journey_date DATE NOT NULL,
  from_station VARCHAR(10) NOT NULL REFERENCES stations(code),
  to_station VARCHAR(10) NOT NULL REFERENCES stations(code),
  class_code VARCHAR(10) NOT NULL,
  quota VARCHAR(10) NOT NULL DEFAULT 'GN',
  booking_status VARCHAR(24) NOT NULL DEFAULT 'PENDING_LOCK',
  payment_status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  payment_intent_id VARCHAR(100),
  total_fare NUMERIC(10, 2) NOT NULL,
  insurance_opted BOOLEAN NOT NULL DEFAULT FALSE, -- Never pre-checked
  lock_token VARCHAR(64),
  lock_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_pnr ON bookings(pnr);

CREATE TABLE IF NOT EXISTS booking_passengers (
  id VARCHAR(36) PRIMARY KEY,
  booking_id VARCHAR(36) NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  age INT NOT NULL,
  gender VARCHAR(5) NOT NULL,
  berth_preference VARCHAR(30),
  booking_status VARCHAR(12) NOT NULL, -- CNF, RAC, WL
  current_status VARCHAR(12) NOT NULL, -- CNF, RAC, WL, CAN
  wl_number INT,                       -- Immutable FIFO number when WL
  rac_number INT,
  seat_inventory_id INT REFERENCES seat_inventory(id),
  coach VARCHAR(10),
  berth_number INT,
  berth_type VARCHAR(10),
  fare NUMERIC(10, 2) NOT NULL,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_booking_passengers_booking ON booking_passengers(booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_passengers_fifo_wl
  ON booking_passengers(current_status, wl_number)
  WHERE current_status = 'WL';

-- 7. Idempotent Signed Payment Webhooks
CREATE TABLE IF NOT EXISTS webhook_events (
  event_id VARCHAR(100) PRIMARY KEY,
  provider VARCHAR(40) NOT NULL DEFAULT 'upi_gateway',
  event_type VARCHAR(60) NOT NULL,
  payload JSONB NOT NULL,
  signature_valid BOOLEAN NOT NULL,
  processing_status VARCHAR(30) NOT NULL DEFAULT 'RECEIVED', -- RECEIVED | PROCESSED | REFUND_TRIGGERED | FAILED
  booking_id VARCHAR(36) REFERENCES bookings(id),
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Smart 1-Stop Connecting Routes
CREATE TABLE IF NOT EXISTS connecting_routes (
  id VARCHAR(36) PRIMARY KEY,
  from_station VARCHAR(10) NOT NULL REFERENCES stations(code),
  hub_station_code VARCHAR(10) NOT NULL REFERENCES stations(code),
  to_station VARCHAR(10) NOT NULL REFERENCES stations(code),
  leg1_train_id VARCHAR(36) NOT NULL REFERENCES trains(id),
  leg2_train_id VARCHAR(36) NOT NULL REFERENCES trains(id),
  buffer_duration VARCHAR(20) NOT NULL,
  buffer_platform_note VARCHAR(60) NOT NULL,
  historical_on_time INT NOT NULL DEFAULT 95,
  total_duration VARCHAR(20) NOT NULL,
  total_distance VARCHAR(24) NOT NULL,
  total_fare NUMERIC(10, 2) NOT NULL,
  is_recommended BOOLEAN NOT NULL DEFAULT FALSE
);

-- 9. E-Catering Catalog & Orders (1-Tap PNR Command Delivery)
CREATE TABLE IF NOT EXISTS ecatering_items (
  id VARCHAR(36) PRIMARY KEY,
  station_code VARCHAR(10) NOT NULL REFERENCES stations(code),
  name VARCHAR(120) NOT NULL,
  vendor VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  rating NUMERIC(3, 1) NOT NULL DEFAULT 4.8,
  image_url TEXT NOT NULL,
  is_veg BOOLEAN NOT NULL DEFAULT TRUE,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS ecatering_orders (
  id VARCHAR(36) PRIMARY KEY,
  pnr VARCHAR(16) NOT NULL,
  item_id VARCHAR(36) NOT NULL REFERENCES ecatering_items(id),
  quantity INT NOT NULL DEFAULT 1,
  coach VARCHAR(10) NOT NULL,
  berth VARCHAR(10) NOT NULL,
  delivery_station VARCHAR(10) NOT NULL REFERENCES stations(code),
  total_amount NUMERIC(10, 2) NOT NULL,
  order_status VARCHAR(24) NOT NULL DEFAULT 'CONFIRMED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. IRCTC Station Hub (Lounges, Retiring Rooms, Digital Cloakrooms)
CREATE TABLE IF NOT EXISTS station_hub_services (
  id VARCHAR(36) PRIMARY KEY,
  station_code VARCHAR(10) NOT NULL REFERENCES stations(code),
  category VARCHAR(30) NOT NULL, -- LOUNGE | RETIRING_ROOM | CLOAKROOM
  title VARCHAR(120) NOT NULL,
  subtitle VARCHAR(100) NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  price_unit VARCHAR(40) NOT NULL,
  tag VARCHAR(40),
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  available_units INT NOT NULL DEFAULT 12
);

CREATE TABLE IF NOT EXISTS station_hub_bookings (
  id VARCHAR(36) PRIMARY KEY,
  service_id VARCHAR(36) NOT NULL REFERENCES station_hub_services(id),
  user_id VARCHAR(36) REFERENCES users(id),
  pnr VARCHAR(16) NOT NULL,
  station_code VARCHAR(10) NOT NULL REFERENCES stations(code),
  duration_hours INT NOT NULL,
  guests_count INT NOT NULL DEFAULT 1,
  total_fare NUMERIC(10, 2) NOT NULL,
  booking_status VARCHAR(24) NOT NULL DEFAULT 'CONFIRMED',
  access_code VARCHAR(16) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
