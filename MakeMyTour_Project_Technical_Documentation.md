# MakeMyTour Technical Documentation

---

## 1. Project Overview & Technology Stack

MakeMyTour is a full-stack travel booking and management platform built as a monorepo with a **Spring Boot 3.4.1 (Java 17)** REST/SSE backend and a **Next.js 15 (App Router, React 19, TypeScript)** frontend backed by **MySQL** and **Flyway** database migrations.

### Technology Stack

| Layer | Technology | Version / Details |
|---|---|---|
| **Backend Runtime** | Java | JDK 17 (`pom.xml` target) |
| **Backend Framework** | Spring Boot | `3.4.1` (`spring-boot-starter-web`, `data-jpa`, `security`, `validation`) |
| **Database** | MySQL | Schema `makemytour_v2`, HikariCP pool (`max: 15`, `min-idle: 5`) |
| **Schema Migrations** | Flyway | `flyway-core`, `flyway-mysql` (`V1` through `V8`) |
| **Authentication** | JWT + Spring Security | `io.jsonwebtoken:jjwt-*` `0.12.6`, stateless sessions, BCrypt password encoding |
| **Real-Time Events** | Server-Sent Events (SSE) | `SseEmitter` via `PricingController` (`/api/pricing/events`) and `CancellationRefundController` (`/api/refunds/events`) |
| **Frontend Framework** | Next.js | `15.1.4` (App Router) |
| **UI Runtime** | React & TypeScript | React `19.0.0`, TypeScript `^5` |
| **State Management** | Redux Toolkit + React-Redux | `@reduxjs/toolkit` `^2.5.0`, `react-redux` `^9.2.0` |
| **Styling & Icons** | Tailwind CSS + Lucide React | Tailwind CSS `^3.4.1`, `lucide-react` `^0.471.1` |
| **HTTP Client** | Axios | `^1.7.9` with JWT & `X-Guest-Session` request interceptors |

---

## 2. Complete Folder & File Structure

```text
make-my-trip-clone-springboot/
├── MakeMyTour_Project_Technical_Documentation.md
├── backend/
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   └── src/
│       ├── main/
│       │   ├── java/com/makemytour/
│       │   │   ├── MakeMyTourApplication.java
│       │   │   ├── booking/          # Flight bookings, passengers, coupons, payments
│       │   │   ├── common/           # GlobalExceptionHandler, BadRequestException, ResourceNotFoundException, HealthController
│       │   │   ├── config/           # DataSeeder
│       │   │   ├── flight/           # Flight entity, FlightRepository, FlightSearchService, FlightController
│       │   │   ├── flightstatus/     # Live status tracking, simulator, notifications
│       │   │   ├── hotel/            # Hotel search, rooms, availability, previews, preferences, bookings, coupons, payments
│       │   │   ├── pricing/          # Dynamic pricing rules, holiday calendar, price history, price freeze, SSE broadcaster
│       │   │   ├── recommendation/   # General travel recommendations (flights, hotels, destinations)
│       │   │   ├── refund/           # Cancellation requests, refund policies, admin refund processing, SSE broadcaster
│       │   │   ├── review/           # Flight & hotel reviews, replies, helpful votes, reports, admin moderation
│       │   │   ├── seat/             # Aircraft layouts, flight seats, holds, seat preferences
│       │   │   ├── security/         # SecurityConfig, JwtAuthenticationFilter, JwtTokenProvider
│       │   │   └── user/             # User entity, Role enum, UserRepository, AuthController, AuthService
│       │   └── resources/
│       │       ├── application.properties
│       │       └── db/migration/
│       │           ├── V1__init_schema.sql
│       │           ├── V2__add_flight_inventory_fields.sql
│       │           ├── V3__increment2_pricing_and_billing.sql
│       │           ├── V4__increment3_cancellation_refunds.sql
│       │           ├── V5__hotel_booking_module.sql
│       │           ├── V6__reviews_ratings.sql
│       │           ├── V7__flight_seat_selection.sql
│       │           └── V8__hotel_room_selection_and_preferences.sql
│       └── test/java/com/makemytour/
│           ├── MakeMyTourApplicationTests.java
│           ├── flightstatus/
│           ├── hotel/
│           ├── pricing/
│           ├── realtime/
│           ├── recommendation/
│           ├── refund/
│           ├── review/
│           └── seat/
└── frontend/
    ├── package.json
    ├── next.config.* / tsconfig.json / tailwind.config.*
    └── src/
        ├── app/                      # Next.js App Router pages
        ├── components/               # Shared common & layout components
        ├── config/                   # roomImages.ts
        ├── features/                 # Feature-scoped UI modules
        ├── lib/                      # formatters.ts, sseClient.ts
        ├── services/                 # Axios API service clients
        ├── store/                    # Redux store & slices
        ├── styles/                   # globals.css
        └── types/                    # Shared TypeScript interfaces
```

---

## 3. Frontend Architecture, Pages, Routes & Components

### App Router Pages (`frontend/src/app/`)

| Route | File | Purpose |
|---|---|---|
| `/` | `app/page.tsx` | Homepage with Flight Search Hero, Recommended Flights, Popular Destinations |
| `/flights` | `app/flights/page.tsx` | Flight search results, dynamic pricing badges, filters, Price Freeze |
| `/flights/details/[id]` | `app/flights/details/[id]/page.tsx` | Flight details, Price Transparency, Price History Chart, Reviews |
| `/flights/passenger-details` | `app/flights/passenger-details/page.tsx` | Passenger info & contact form, continues to seat selection |
| `/flights/seat-selection` | `app/flights/seat-selection/page.tsx` | Interactive 2D aircraft silhouette seat map, holds, preferences |
| `/flights/billing` | `app/flights/billing/page.tsx` | Flight fare summary, coupon application, seat charges, simulated payment |
| `/flights/confirmation/[bookingId]` | `app/flights/confirmation/[bookingId]/page.tsx` | Flight booking confirmation, assigned seats, printable invoice |
| `/flights/status` & `/flight-status` | `app/flights/status/page.tsx`, `app/flight-status/page.tsx` | Live flight status search, tracked flights, notifications, admin simulator |
| `/hotels` | `app/hotels/page.tsx` | Hotel search panel, Recommended Hotels, filters, sorting, listings |
| `/hotels/[hotelId]` | `app/hotels/[hotelId]/page.tsx` | Hotel details, gallery, Room Selection, 3D-inspired preview, upgrades, preferences, reviews |
| `/hotels/guest-details` | `app/hotels/guest-details/page.tsx` | Hotel guest & contact form |
| `/hotels/billing` | `app/hotels/billing/page.tsx` | Hotel fare breakdown, coupons, simulated payment |
| `/hotels/confirmation/[bookingId]` | `app/hotels/confirmation/[bookingId]/page.tsx` | Hotel confirmation, room/upgrade details, printable invoice |
| `/my-trips` | `app/my-trips/page.tsx` | Authenticated user's Flight & Hotel bookings, cancellations, refund tracker |
| `/admin/pricing` | `app/admin/pricing/page.tsx` | Admin Dynamic Pricing rules, holidays, price history |
| `/admin/refunds` | `app/admin/refunds/page.tsx` | Admin Refund Management queue, policy tiers, status updates |
| `/admin/reviews` | `app/admin/reviews/page.tsx` | Admin Review Moderation (reported/hidden reviews) |
| `/services/[service]` | `app/services/[service]/page.tsx` | Secondary travel service landing pages |

### Redux Store (`frontend/src/store/store.ts`)
- `authSlice`: Authenticated user (`id`, `name`, `email`, `role`), JWT token persistence.
- `bookingSlice`: Active flight booking draft (flight ID, cabin, passengers, selected seats, lock code, coupon).
- `hotelBookingSlice`: Active hotel booking draft (`hotelId`, `roomTypeId`, `roomCategory`, `upgradedFromRoomName`, `preferenceSnapshot`, dates, `roomCount`, guests, coupon).
- `flightTrackerSlice`: Tracked flight numbers and notification state.

### Feature Components (`frontend/src/features/`)
- **Layout & Common**: `Navbar`, `TravelServiceBar`, `FlightsTabShell`, `Footer`, `AuthModal`.
- **Flight Search & Status**: `FlightSearchHero`, `FlightSearchPanel`, `CityAirportSelect`, `FlightStatusDashboard`, `FlightStatusDetailCard`, `FlightTimeline`, `TrackedFlightCard`, `useFlightStatusPoller`.
- **Pricing & Refunds**: `PriceFreezeWidget`, `PriceHistoryChart`, `PriceTransparencyCard`, `CancellationModal`, `RefundStatusTracker`.
- **Flight Seat Selection**: `AircraftSilhouette`, `AircraftSeatMap`, `Seat`, `SeatLegend`, `SeatPriceTooltip`, `PassengerSeatAssignment`, `SelectedSeatSummary`, `SeatPreferenceSelector`.
- **Hotels & Room Selection**: `HotelSearchPanel`, `HotelFilters`, `HotelSort`, `HotelCard`, `HotelDetails`, `HotelImageGallery`, `HotelImageWithFallback`, `RoomSelectionSection`, `RoomTypeCard`, `RoomPreviewGallery`, `RoomImageViewer`, `RoomAmenities`, `RoomAvailabilityBadge`, `RoomPriceBreakdown`, `RoomUpgradeSelector`, `RoomQuantitySelector`, `RoomPreferenceSelector`, `SelectedRoomSummary`, `HotelGuestDetailsForm`, `HotelFareSummary`, `HotelCouponInput`, `HotelPaymentForm`, `HotelBookingConfirmation`, `HotelInvoice`, `HotelBookingCard`.
- **Reviews & Recommendations**: `ReviewSection`, `ReviewRatingSummary`, `ReviewCard`, `ReviewForm`, `ReviewReply`, `ReviewReportModal`, `RecommendationSection`, `FlightRecommendationCard`, `HotelRecommendationCard`, `DestinationRecommendationCard`, `RecommendationReason`.

---

## 4. Backend Architecture, Packages, Services & Controllers

The backend follows a modular domain-driven package structure under `com.makemytour`:
- **`user` & `security`**: Stateless JWT authentication (`JwtTokenProvider`, `JwtAuthenticationFilter`, `SecurityConfig`), registration/login (`AuthController`, `AuthService`).
- **`flight` & `flightstatus`**: Flight search (`FlightSearchService`), status lifecycle & simulator (`FlightStatusService`, `FlightSimulatorService`, `FlightNotificationService`).
- **`pricing`**: Dynamic pricing rule evaluation, holiday surges, price history logging, price freezes (`DynamicPricingService`, `PriceFreezeService`, `PricingEventBroadcaster`).
- **`seat`**: Aircraft layout seeding (`SeatSeeder`), seat map retrieval, pessimistic locking (`PESSIMISTIC_WRITE`), 10-minute holds, and user seat preferences (`SeatService`, `SeatController`).
- **`booking`**: Flight booking preview, creation, simulated payment, invoice generation (`BookingService`, `BookingController`).
- **`refund`**: Partial/full flight booking cancellations, tiered refund policy calculation, admin refund processing, SSE updates (`CancellationRefundService`, `RefundPolicyService`, `RefundEventBroadcaster`, `CancellationRefundController`, `AdminRefundController`).
- **`hotel`**: Hotel search/filtering (`HotelSearchService`), coupon validation (`HotelCouponService`), room enrichment (`HotelRoomSeeder`), room preferences (`RoomPreferenceService`), hotel bookings/payments/invoices (`HotelBookingService`), and controllers (`HotelController`, `RoomPreferenceController`, `HotelBookingController`).
- **`review`**: Flight & hotel reviews, verified booking checks, replies, helpful votes, abuse reporting, and admin moderation (`ReviewService`, `ReviewController`, `AdminReviewController`).
- **`recommendation`**: Non-personalized general recommendations (`RecommendationService`, `RecommendationController`).
- **`common`**: `GlobalExceptionHandler` for uniform JSON error responses and `HealthController`.

---

## 5. Database Schema, Tables & Relationships

Managed strictly via Flyway (`spring.jpa.hibernate.ddl-auto=validate`) across `V1`–`V8`:

| Migration | Tables Created / Altered | Key Relationships |
|---|---|---|
| **V1** | `users`, `flights`, `flight_status_history`, `tracked_flights`, `flight_notifications` | `tracked_flights` / `flight_notifications` -> `users`, `flights` |
| **V2** | `flights` (inventory columns added) | `total_seats`, `available_seats`, `base_fare` |
| **V3** | `pricing_rules`, `holiday_calendar`, `flight_price_history`, `price_freezes`, `coupons`, `flight_bookings`, `booking_passengers`, `booking_payments` | `flight_bookings` -> `users`, `flights`, `price_freezes`; `booking_passengers` & `booking_payments` -> `flight_bookings` |
| **V4** | `booking_passengers` (status), `refund_policies`, `refund_policy_tiers`, `cancellation_requests`, `cancellation_passengers`, `refunds`, `refund_audit_logs` | `refund_policy_tiers` -> `refund_policies`; `cancellation_requests` -> `flight_bookings`, `users`; `refunds` -> `cancellation_requests`, `flight_bookings` |
| **V5** | `hotels`, `hotel_images`, `hotel_amenities`, `hotel_room_types`, `hotel_room_availability`, `hotel_bookings`, `hotel_booking_guests`, `hotel_payments`, `hotel_coupons` | `hotel_room_types` -> `hotels`; `hotel_room_availability` -> `hotel_room_types` (unique `(room_type_id, availability_date)`); `hotel_bookings` -> `users`, `hotels`, `hotel_room_types` |
| **V6** | `reviews`, `review_replies`, `review_helpful_votes`, `review_reports` | `reviews` -> `users`, `flights`, `hotels`; `review_replies`, `review_helpful_votes`, `review_reports` -> `reviews`, `users` |
| **V7** | `aircraft_layouts`, `flight_seats`, `user_seat_preferences`; altered `booking_passengers`, `flight_bookings` | `flight_seats` -> `flights`, `aircraft_layouts`; `user_seat_preferences` -> `users`; `booking_passengers` stores `seat_id`, `seat_number`, `seat_category`, `seat_charge` |
| **V8** | `hotel_room_images`, `hotel_room_amenities`, `user_room_preferences`; altered `hotel_room_types`, `hotel_bookings` | `hotel_room_images` & `hotel_room_amenities` -> `hotel_room_types`; `user_room_preferences` -> `users`; `hotel_bookings` stores `room_category`, `upgraded_from_room_name`, `preference_snapshot` |

---

## 6. API Documentation (Endpoints & Authentication)

- **Authentication Mechanism**: Bearer JWT in `Authorization: Bearer <token>` header; guest flows use `X-Guest-Session` header.
- **Public Endpoints** (`permitAll`):
  - `GET /api/health`
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
  - `GET /api/flights/search`, `GET /api/flights/airports`, `GET /api/flights/{id}`
  - `GET /api/flight-status/search`, `/all`, `/{flightNumber}`, `POST /api/flight-status/batch`
  - `GET /api/pricing/**`, `POST /api/pricing/freeze/{flightId}`, `DELETE /api/pricing/freeze/{lockId}` (session/user scoped)
  - `GET /api/seats/flight/{flightId}`, `POST /api/seats/flight/{flightId}/hold`, `DELETE /api/seats/flight/{flightId}/hold/{seatId}`, `POST /api/seats/flight/{flightId}/validate`
  - `GET /api/hotels/destinations`, `/search`, `/{hotelId}`, `/{hotelId}/rooms`, `/rooms/{roomTypeId}/availability`, `/coupons`, `POST /api/hotels/coupons/validate`
  - `POST /api/bookings/preview`, `POST /api/bookings`, `GET /api/bookings/{bookingId}`, `GET /api/bookings/{bookingId}/invoice`, `POST /api/bookings/{bookingId}/payment/simulate`, `GET /api/bookings/coupons`
  - `POST /api/hotel-bookings/preview`, `POST /api/hotel-bookings`, `GET /api/hotel-bookings/{bookingId}`, `GET /api/hotel-bookings/{bookingId}/invoice`, `POST /api/hotel-bookings/{bookingId}/payment/simulate`
  - `GET /api/reviews/flights/{flightId}`, `GET /api/reviews/hotels/{hotelId}`, `GET /api/reviews/{reviewId}`
  - `GET /api/recommendations`
- **Authenticated User Endpoints** (`authenticated()`):
  - `GET /api/auth/me`
  - `GET /api/bookings/my`, `POST /api/bookings/{bookingId}/cancel/preview`, `POST /api/bookings/{bookingId}/cancel`, `GET /api/bookings/{bookingId}/cancellations`, `GET /api/refunds/events`, `/my`, `/{refundId}`
  - `GET /api/hotel-bookings/my`
  - `GET / PUT /api/seats/preferences`
  - `GET / PUT /api/hotels/preferences`
  - `GET / POST / DELETE /api/flight-status/tracked/**`, `GET / PATCH / DELETE /api/flight-status/notifications/**`
  - `POST / PUT / DELETE /api/reviews/**` (create/edit/delete reviews, replies, helpful votes, reports)
- **Admin Endpoints** (`hasRole("ADMIN")`):
  - `GET / PUT / POST / DELETE /api/admin/pricing/**`
  - `GET / POST / PUT /api/admin/refunds/**`, `/api/admin/refund-policies/**`
  - `GET / POST / DELETE /api/admin/reviews/**`
  - `POST /api/flight-status/simulator/**`

---

## 7. Implemented Modules & Functionality

1. **Auth & Security**: JWT registration/login, role-based access (`ROLE_USER`, `ROLE_ADMIN`), guest session support.
2. **Flight Search & Live Status**: Multi-airport search, flight status timeline, flight tracking, simulated delays/status transitions, notifications.
3. **Dynamic Pricing & Price Freeze**: Demand/holiday/cabin pricing multipliers, real-time SSE rule updates, 15-minute fare lock (`PriceFreeze`), price history chart.
4. **Flight Seat Selection**: Top-down 2D aircraft silhouette (`A320_STD_3_3`, `B737_MULTI_2_2_3_3`, `B787_WIDE_1_1_2_2_3_3`), category-based seat pricing, 10-minute temporary holds with `PESSIMISTIC_WRITE` locking, passenger-to-seat assignment, optional saved seat preferences.
5. **Flight Booking, Cancellation & Refunds**: Coupon evaluation, GST/service fees, simulated payment, printable invoice, partial/full passenger cancellation, tiered refund policy calculation, admin refund queue with SSE live status updates.
6. **Hotels, Room Selection, Preview & Upgrades**: 15 seeded hotels, search/filter/sort, per-date room inventory, **Select Your Room** UI, 3D-inspired multi-image room preview gallery & full-size viewer, room amenities, room upgrades with live backend availability revalidation, quantity selector, saved room preferences, hotel coupons, GST (`12%`/`18%`), simulated payment, and printable hotel invoice.
7. **Reviews & Ratings**: 50+ seeded demo reviews, star distribution summary, verified booking badges, helpful votes, replies, abuse reporting, and admin moderation.
8. **General Recommendations**: Non-personalized Recommended Flights, Popular Destinations (homepage), and Recommended Hotels (`/hotels`).

---

## 8. User Roles & Permissions

- **Guest (Unauthenticated + `X-Guest-Session`)**: Can search flights/hotels, freeze fares, hold seats, complete flight/hotel bookings, view own guest booking/invoice by session ID, read reviews and recommendations. Cannot access `/my-trips`, save seat/room preferences, submit reviews, cancel/request refunds, or access `/admin/*`.
- **`ROLE_USER`**: All guest capabilities plus `/my-trips`, flight/hotel booking history, flight cancellations & refund tracking, flight tracking/notifications, saving seat & hotel room preferences, and writing/voting/reporting reviews.
- **`ROLE_ADMIN`**: All user capabilities plus `/admin/pricing`, `/admin/refunds`, `/admin/reviews`, and flight status simulator controls.

---

## 9. Booking, Payment & Business Workflows

### Flight Booking Workflow
1. **Search & Select Flight** (`/flights`) -> optionally lock fare via `PriceFreeze`.
2. **Enter Passenger Details** (`/flights/passenger-details`) -> **Continue to Seat Selection**.
3. **Select Seats** (`/flights/seat-selection`) -> acquires 10-minute temporary seat holds (`POST /api/seats/flight/{flightId}/hold`) or skips seat selection.
4. **Billing & Payment** (`/flights/billing`) -> `POST /api/bookings/preview` validates fare, freeze, coupon, and seat availability (`SeatService.validateSelection`), then `POST /api/bookings` locks seats (`PESSIMISTIC_WRITE`) and creates `PENDING_PAYMENT` booking.
5. **Payment Simulation** (`POST /api/bookings/{id}/payment/simulate`):
   - `SUCCESS`: Marks booking `CONFIRMED`, deducts `Flight.availableSeats`, marks seats `OCCUPIED`, marks `PriceFreeze` used.
   - `FAILED` / `CANCELLED`: Releases seat holds immediately; does not deduct flight seats.
6. **Confirmation & Invoice** (`/flights/confirmation/[bookingId]`).

### Hotel Booking Workflow
1. **Search & Select Hotel** (`/hotels` -> `/hotels/[hotelId]`).
2. **Room Selection & Upgrade** (`RoomSelectionSection`): Compare room categories, preview room gallery, optionally upgrade or adjust room quantity, revalidate availability via `GET /api/hotels/rooms/{roomTypeId}/availability`.
3. **Guest Details** (`/hotels/guest-details`).
4. **Billing & Payment** (`/hotels/billing`): `POST /api/hotel-bookings/preview` computes backend subtotal, property discount, coupon discount, GST (`12%` if `<= ₹7,500/night`, `18%` if `> ₹7,500/night`), and `₹399` service fee; `POST /api/hotel-bookings` creates `PENDING_PAYMENT` booking.
5. **Payment Simulation** (`POST /api/hotel-bookings/{id}/payment/simulate`):
   - `SUCCESS`: Locks `HotelRoomAvailability` across stay dates (`findForStayWithLock`), deducts `availableRooms`, increments coupon `usedCount`, marks booking `CONFIRMED`.
   - `FAILED` / `CANCELLED`: Does not deduct `HotelRoomAvailability`.
6. **Confirmation & Invoice** (`/hotels/confirmation/[bookingId]`).

---

## 10. Environment Variables & Configuration

### Backend (`backend/src/main/resources/application.properties`)

| Variable | Default Value | Description |
|---|---|---|
| `SERVER_PORT` | `4040` | HTTP port for Spring Boot |
| `DB_URL` | `jdbc:mysql://localhost:3306/makemytour_v2?...` | MySQL JDBC connection string |
| `DB_USERNAME` | `root` | MySQL username |
| `DB_PASSWORD` | `root` | MySQL password |
| `JWT_SECRET` | Built-in dev hex key | HMAC secret for signing JWTs |
| `JWT_EXPIRATION_MS` | `86400000` (24h) | JWT token TTL in milliseconds |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated allowed CORS origins |

### Frontend
- `NEXT_PUBLIC_API_BASE_URL` (optional; defaults to `http://localhost:4040` in `frontend/src/services/api.ts`).

---

## 11. Third-Party Libraries & Dependencies

- **Backend (`backend/pom.xml`)**: Spring Boot (`web`, `data-jpa`, `security`, `validation`, `test`), `mysql-connector-j`, `jjwt-api`/`impl`/`jackson` (`0.12.6`), `flyway-core`, `flyway-mysql`, `lombok` (`1.18.42`), `spring-security-test`.
- **Frontend (`frontend/package.json`)**: `next` (`15.1.4`), `react` / `react-dom` (`19.0.0`), `@reduxjs/toolkit` (`^2.5.0`), `react-redux` (`^9.2.0`), `axios` (`^1.7.9`), `lucide-react` (`^0.471.1`), `tailwindcss` (`^3.4.1`), `typescript` (`^5`).

---

## 12. Testing Coverage & Known Issues

### Backend Test Suite (`cd backend && ./mvnw test`)
Latest verified run: **49/49 tests passing**, `0` failures, `0` errors, `0` skipped across 13 test classes:
- `MakeMyTourApplicationTests`
- `AuthAndFlightSearchIntegrationTest`, `FlightSimulatorAndNotificationTest`, `FlightStatusSecurityIntegrationTest`, `FlightStatusServiceTest`
- `Increment2PricingAndBookingIntegrationTest`, `RealTimeSyncIntegrationTest`
- `Increment3CancellationRefundTest`
- `SeatSelectionIntegrationTest`
- `HotelModuleIntegrationTest`, `HotelRoomSelectionIntegrationTest`
- `ReviewModuleIntegrationTest`
- `RecommendationIntegrationTest`

### Frontend Checks (`npx tsc --noEmit && npm run build`)
Latest verified run: Exited with code `0`, generating all Next.js App Router pages cleanly.

### Known Issues / Limitations
- **Simulated Payments & Notifications**: Payment gateways (`UPI`, `CARD`, `NET_BANKING`) and email/SMS notifications are simulated locally; no real PSP or SMTP/SMS provider is wired.
- **3D Room Preview**: Implemented as a 3D-inspired multi-angle image gallery using the 3 supplied demo URLs rather than a WebGL/3D model engine.
- **Hotel Cancellation/Refund**: Cancellation & automated tiered refund workflows are implemented for flight bookings; hotel bookings do not yet expose a self-service cancellation/refund flow.

---

## 13. Current Implementation Status & Incomplete Features

- **Completed**: Authentication & RBAC, Flight Search & Live Status, Dynamic Pricing & Price Freeze (with SSE), Flight Booking & Simulated Payment, Cancellation & Refund Management (with SSE), Flight Seat Selection, Hotels Search & Booking, Hotel Room Selection/Preview/Upgrades/Preferences, Reviews & Ratings, General Travel Recommendations.
- **Not Implemented / Future Scope**:
  - Real payment gateway integration (Razorpay/Stripe).
  - Hotel booking cancellation & refund workflow.
  - True WebGL/3D room walkthroughs.
  - Secondary service pages (`/services/[service]`) beyond placeholder/informational views.

---

## 14. Deployment Architecture & Requirements

- **Runtime Requirements**:
  - JDK 17+ (to run Spring Boot JAR on port `4040`)
  - Node.js 20+ (to run `next start` on port `3000`)
  - MySQL 8.x+ (with `makemytour_v2` schema)
- **Production Build & Startup**:
  1. **Database**: Provision MySQL and set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`. Flyway automatically validates and applies `V1`–`V8` on backend startup.
  2. **Backend**: Set `JWT_SECRET` and `CORS_ALLOWED_ORIGINS`, build with `cd backend && ./mvnw clean package -DskipTests`, and run the packaged JAR.
  3. **Frontend**: Set `NEXT_PUBLIC_API_BASE_URL`, build with `cd frontend && npm ci && npm run build`, and start with `npm run start` behind a reverse proxy (e.g., Nginx/Cloudflare) routing `/api/*` to `:4040` and `/*` to `:3000`.
