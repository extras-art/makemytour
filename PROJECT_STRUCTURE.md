# Project Structure & File Map: MakeMyTour (Full-Stack Monorepo)

An enterprise-grade MakeMyTrip clone featuring a **Spring Boot** (Java) REST backend and a **Next.js / React / TypeScript / Tailwind CSS** frontend.

---

## 1. High-Level Monorepo Overview

```
makemytour/
├── .env.example                     # Environment variables template for root services
├── .gitignore                       # Git ignore rules for Maven, IDEs, and environments
├── pom.xml                          # Maven build specification for Spring Boot backend
├── mvnw / mvnw.cmd                  # Maven wrappers for Linux/macOS and Windows
├── README.md                        # Root repository documentation
├── src/                             # Spring Boot Backend Source Code
│   ├── main/
│   │   ├── java/com/makemytrip/makemytrip/   # Java Application Packages
│   │   └── resources/                        # Config, SQL migrations & seed data
│   └── test/                                 # Unit & Integration Tests
└── makemytour/                      # Next.js Frontend Application
    ├── package.json                 # Node.js dependencies & scripts
    ├── tsconfig.json                # TypeScript compiler configuration
    ├── next.config.ts               # Next.js configuration
    ├── tailwind.config.ts           # Tailwind CSS theme & plugin setup
    ├── components.json              # Shadcn UI configuration
    ├── public/                      # Static assets, SVG icons, favicon
    └── src/                         # Frontend Application Source Code
        ├── api/                     # Axios HTTP client & base endpoints
        ├── components/              # Shared UI & navigation components
        ├── features/                # Modular domain-driven features
        ├── lib/                     # Helpers & utility functions
        ├── pages/                   # Next.js Page Router views & API routes
        ├── store/                   # Redux Toolkit global state store
        └── styles/                  # Global CSS styles (Tailwind layers)
```

---

## 2. Backend Architecture (`src/main/`)

### 2.1 Package: `com.makemytrip.makemytrip`

#### Core Application & Configurations
* `MakemytripApplication.java`: Main Spring Boot entry point (`@SpringBootApplication`, `@EnableScheduling`).
* `config/SecurityConfig.java`: Spring Security filter chain, CORS configuration, CSRF disabling, stateless session management, role-based route authorizers.
* `config/JwtUtil.java`: JWT generation, parsing, signing, and token validation.
* `config/JwtAuthenticationFilter.java`: Per-request JWT Bearer token authentication filter.
* `exceptions/GlobalExceptionHandler.java`: Controller advice handling API errors, validation errors, resource conflicts, and standardized JSON error payloads.
* `exceptions/ResourceNotFoundException.java`, `UserAlreadyExistsException.java`, `InsufficientInventoryException.java`: Custom domain exception classes.

#### Data Models / JPA Entities (`models/`)
* `Users.java`: User entity (`id`, `name`, `email`, `password`, `role`, `phoneNumber`, `address`, `createdAt`).
* `Flight.java`: Flight entity (`id`, `flightNumber`, `airline`, `origin`, `destination`, `departureTime`, `arrivalTime`, `price`, `availableSeats`, `totalSeats`, `status`).
* `Hotel.java`: Hotel entity (`id`, `name`, `city`, `location`, `pricePerNight`, `availableRooms`, `rating`, `amenities`, `imageUrl`).
* `Booking.java`: Unified booking entity (`id`, `user`, `bookingType` [FLIGHT/HOTEL], `flight`, `hotel`, `bookingDate`, `status`, `totalAmount`, `checkInDate`, `checkOutDate`).

#### Core Controllers, Services & Repositories
* `controllers/`:
  * `UserController.java`: Authentication endpoints (`/api/users/register`, `/api/users/login`), user profile retrieval/updates.
  * `BookingController.java`: Booking creation, retrieval by user ID, cancellation requests.
  * `RootController.java`: Health check and base service info.
  * `AdminController.java`: High-level administrative operations.
* `services/`:
  * `UserServices.java`: User registration, BCrypt password hashing, JWT authentication, user profile management.
  * `BookingService.java`: Transactional booking creation, inventory validation/decrementing, booking query operations.
* `repositories/`:
  * `UserRepository.java`, `FlightRepository.java`, `HotelRepository.java`, `BookingRepository.java`: Spring Data JPA repositories with custom search and filtering queries.

---

### 2.2 Specialized Backend Modules

#### Admin Panel Subsystem (`adminpanel/`)
* **Controller**: `controller/AdminCommandCenterController.java` (`/api/admin/command-center/*`)
* **Services**:
  * `service/AdminDashboardService.java`: Overview metrics, revenue aggregation, system health stats.
  * `service/AdminInventoryManagementService.java`: Flight & hotel upsert, inventory adjustment, capacity overrides.
  * `service/AdminUserManagementService.java`: User listing, role updates, account status locks.
  * `service/AdminBookingRefundService.java`: Refund approvals/rejections and manual status adjustments.
  * `service/AdminAuditLogService.java`: Audit trail recording and retrieval for admin actions.
* **DTOs**: `AdminOverviewStatsDTO`, `AdminFlightDTO`, `AdminHotelDTO`, `AdminBookingDTO`, `AdminUserDTO`, `AdminAuditLogDTO`, `FlightUpsertRequestDTO`, `HotelUpsertRequestDTO`.

#### Cancellation & Refund Subsystem (`cancellationrefund/`)
* **Controller**: `controller/CancellationRefundController.java` (`/api/cancellations/*`)
* **Model**: `model/BookingCancellationRecord.java`, `model/CancellationReasonEnum.java`, `model/RefundStatusEnum.java`
* **Repository**: `repository/BookingCancellationRepository.java`
* **Services**:
  * `service/RefundPolicyCalculatorService.java`: Time-window based refund calculation (e.g. 100% before 48h, 50% before 24h, non-refundable).
  * `service/BookingCancellationService.java`: End-to-end cancellation orchestration, inventory replenishment, refund record creation.
* **DTOs**: `CancelBookingRequestDTO`, `RefundQuoteDTO`, `CancellationRefundTrackerDTO`, `RefundStatusUpdateRequestDTO`, `CancellationTrendStatsDTO`.

#### Dynamic Pricing Engine (`dynamicpricing/`)
* **Model**: `model/PriceLock.java`, `model/PriceHistoryEntry.java`, `model/EntityType.java`
* **Services**:
  * `service/DynamicPricingEngineService.java`: Algorithmic demand-based multiplier, seat/room scarcity calculation, seasonal pricing adjustment.
  * `service/PriceFreezeService.java`: Time-limited fare freeze locks (guaranteed price reserve for 15-30 minutes).
  * `service/SeasonalCalendarHelper.java`: Holiday, weekend, and peak season date detection.
* **DTOs**: `PriceBreakdownDTO`, `BasePriceEstimateDTO`.

#### Flight Status Tracking & Simulator (`features/flightstatus/`)
* **Controller**: `controller/FlightStatusController.java` (`/api/flight-status/*`)
* **Model**: `model/FlightStatusEnum.java` (SCHEDULED, ON_TIME, DELAYED, BOARDING, DEPARTED, IN_AIR, LANDED, CANCELLED)
* **Service**: `service/FlightStatusSimulatorService.java`: Live flight telemetry simulator, gate updates, delay calculations.
* **DTOs**: `FlightStatusUpdateDTO`, `BatchFlightStatusRequest`.

#### Daily SQL Inventory Scheduler (`sqldailyupdate/`)
* **Scheduler**: `scheduler/DailyInventoryScheduler.java`: Automated cron task to reset/replenish daily flight schedules and hotel availability.
* **Controller**: `controller/InventoryUpdateAdminController.java`: Manual trigger endpoint for inventory refresh.
* **Generator**: `generator/InventoryDataGenerator.java`: Procedural generation of realistic flight schedules, pricing curves, and room allocations.
* **Service**: `service/BaselinePriceCache.java`, `service/HotelInventoryUpdateService.java`, `service/FlightInventoryUpdateService.java`, `service/DailyInventoryUpdateService.java`.

---

### 2.3 Database & Migrations (`src/main/resources/`)
* `application.properties`: MySQL database configuration, JPA/Hibernate DDL settings, Flyway migration toggles, JWT secret configurations.
* `db/migration/V1__baseline_schema.sql`: Initial DDL for `users`, `flights`, `hotels`, `bookings` tables.
* `db/migration/V2__production_upgrades.sql`: DDL extensions for price locks, audit logs, flight status fields, and cancellation records.
* `db/seed_demo_data.sql`: Seed data for airlines, sample domestic/international flights, hotels across cities, and demo users.

---

## 3. Frontend Architecture (`makemytour/`)

### 3.1 Routing & Pages (`src/pages/`)
* `_app.tsx`: Application wrapper integrating Redux Provider, global styles, and notifications.
* `_document.tsx`: Custom HTML shell with fonts and meta tags.
* `index.tsx`: Homepage with dual tab search engine (Flights & Hotels), featured deals, and banners.
* `book-flight/[id]/index.tsx`: Flight booking page with seat selection, passenger details form, price freeze banner, and payment simulation.
* `book-hotel/[id]/index.tsx`: Hotel room selection, check-in/check-out date picker, guest configuration, and checkout.
* `flight-status/index.tsx`: Live flight status lookup, delay tracking, and interactive status timeline.
* `profile/index.tsx`: User dashboard displaying upcoming/past trips, cancellation triggers, and refund statuses.
* `admin/index.tsx`: Admin Command Center dashboard (Overview, Inventory, Bookings, Refunds, Users, Audit Logs).
* `404.tsx`, `500.tsx`, `_error.tsx`: Custom error boundary and fallback pages.

---

### 3.2 Modular Features (`src/features/`)

#### 1. `features/admin-panel/`
* `api/adminApi.ts`: Admin REST API calls (metrics, user status toggles, inventory updates).
* `components/`:
  * `AdminSidebarLayout.tsx`: Tabbed sidebar navigation for admin operations.
  * `AdminRouteGuard.tsx`: Client-side RBAC protection enforcing `ADMIN` role.
  * `WelcomeAdminSplash.tsx`: Quick overview greeting and summary metrics banner.
* `views/`:
  * `OverviewTab.tsx`: KPI cards (revenue, active bookings, occupancy, cancellations).
  * `FlightsManagementTab.tsx` & `HotelsManagementTab.tsx`: CRUD data tables for inventory.
  * `BookingsAndRefundsTab.tsx`: Booking lookup with refund approve/reject actions.
  * `UsersManagementTab.tsx`: User list, role escalation, and profile inspect.
  * `PricingManagementTab.tsx`: Surge pricing multipliers and rule configurations.
  * `InventoryAutomationTab.tsx`: Trigger daily SQL refresh scheduler on-demand.
  * `AuditLogsTab.tsx`: Action audit trails with timestamps and user identifiers.
* `types/admin.types.ts`: TypeScript contracts for admin payloads and responses.

#### 2. `features/cancellation-refund/`
* `api/cancellationApi.ts`: API methods for requesting quotes and submitting cancellations.
* `components/`:
  * `CancelBookingModal.tsx`: Step-by-step modal showing penalty calculations and confirmation.
  * `RefundStatusTrackerCard.tsx`: Stepper visualizing refund pipeline (Requested -> Approved -> Processed -> Credited).
  * `CancellationReasonAnalyticsWidget.tsx`: Breakdown of cancellation reasons.
* `types/cancellation.types.ts`: Type definitions for refund quotes and records.

#### 3. `features/dynamic-pricing/`
* `api/pricingApi.ts`: Dynamic quote generation and price lock reservation APIs.
* `components/`:
  * `PriceFreezeWidget.tsx`: Interactive card allowing users to freeze price for a nominal deposit.
  * `InteractivePriceHistoryChart.tsx`: SVG trend graph showing price fluctuation over the last 14 days.
  * `PriceTransparencyBadge.tsx`: Visual badge indicating whether current price is below or above average.
  * `PriceTrendDrawer.tsx`: Slide-over drawer detailing base fare, taxes, and surge breakdown.
* `hooks/usePriceFreezeCountdown.ts`: Real-time countdown timer hook for expiring price locks.
* `types/pricing.types.ts`: Type definitions for price locks and fee breakdowns.

#### 4. `features/flight-status/`
* `api/flightStatusApi.ts`: Flight status query and live polling endpoints.
* `components/`:
  * `FlightStatusCard.tsx`: Status badge with scheduled vs actual departure/arrival times.
  * `LiveTrackerDashboard.tsx`: Interactive board showing active flights, delays, and terminal gates.
  * `NotificationCenter.tsx`: Toast / drawer for flight delay alerts.
  * `TrackFlightButton.tsx`: Quick-action toggle to pin flight to tracked list.
* `hooks/useFlightStatusPoller.ts`: SWR-style interval polling hook for active flights.
* `store/flightTrackerSlice.ts`: Redux state managing tracked flight list.
* `types/flightStatus.types.ts`: Flight status enumerations and interface contracts.

---

### 3.3 Shared Components & Utilities (`src/components/`, `src/lib/`, `src/store/`)
* `components/ui/`: Radix-based reusable primitives (`button.tsx`, `card.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `input.tsx`, `label.tsx`, `scroll-area.tsx`, `table.tsx`, `tabs.tsx`, `textarea.tsx`, `avatar.tsx`).
* `components/Navbar.tsx`: Header with brand logo, flight/hotel navigation, and user auth modal trigger.
* `components/Fotter.tsx`: Footer with links, copyright, and platform disclaimer.
* `components/SignupDialog.tsx`: Modal dialog handling Login and Register switching.
* `components/SearchSelect.tsx`: Accessible searchable dropdown for airport and city selection.
* `components/Loader.tsx`: Custom animated spinner and skeletons.
* `lib/utils.ts`: Tailwind CSS `cn()` class merging utility.
* `lib/hotelImages.ts`: High-res curated image mappings for hotel listings.
* `store/index.js`: Global Redux store combining auth, booking, and flight tracker reducers.
* `api/index.ts`: Axios client configured with JWT interceptors.

---

## 4. Key Configuration Files

| Path | Purpose |
|------|---------|
| `pom.xml` | Spring Boot 3.x dependencies (Spring Web, Data JPA, Security, MySQL Connector, Flyway, Lombok, JWT) |
| `src/main/resources/application.properties` | Backend port (`8080`), database URL, Flyway settings, and JWT secret key |
| `makemytour/package.json` | Next.js 15, React 19, Tailwind CSS, Lucide icons, Redux Toolkit, Axios |
| `makemytour/next.config.ts` | Next.js build config, React strict mode, image remote patterns |
| `makemytour/tailwind.config.ts` | Theme colors, animations, shadcn UI design tokens |
| `makemytour/components.json` | Shadcn CLI configuration for component generation |

