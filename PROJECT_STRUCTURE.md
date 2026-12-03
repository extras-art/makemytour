# MakeMyTour — Project Structure

```
MakeMyTour/
├── backend/
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd / .mvn/
│   └── src/
│       ├── main/
│       │   ├── java/com/makemytour/
│       │   │   ├── MakeMyTourApplication.java
│       │   │   ├── common/
│       │   │   │   ├── ApiErrorResponse.java
│       │   │   │   ├── BadRequestException.java
│       │   │   │   ├── ConflictException.java
│       │   │   │   ├── GlobalExceptionHandler.java
│       │   │   │   ├── HealthController.java
│       │   │   │   └── ResourceNotFoundException.java
│       │   │   ├── config/
│       │   │   │   └── DataSeeder.java
│       │   │   ├── security/
│       │   │   │   ├── JwtAuthenticationFilter.java
│       │   │   │   ├── JwtTokenProvider.java
│       │   │   │   └── SecurityConfig.java
│       │   │   ├── user/
│       │   │   │   ├── AuthController.java
│       │   │   │   ├── AuthDtos.java
│       │   │   │   ├── AuthService.java
│       │   │   │   ├── User.java
│       │   │   │   └── UserRepository.java
│       │   │   ├── flight/
│       │   │   │   ├── Flight.java
│       │   │   │   └── FlightRepository.java
│       │   │   └── flightstatus/
│       │       ├── controller/FlightStatusController.java
│       │       ├── dto/{BatchFlightRequest,FlightNotificationDto,FlightStatusDto,SimulatorUpdateRequest}.java
│       │       ├── entity/{FlightNotification,FlightStatusHistory,TrackedFlight}.java
│       │       ├── enums/FlightStatusEnum.java
│       │       ├── notification/FlightNotificationService.java
│       │       ├── repository/{FlightNotificationRepository,FlightStatusHistoryRepository,TrackedFlightRepository}.java
│       │       ├── service/FlightStatusService.java
│       │       └── simulator/FlightSimulatorService.java
│       │   └── resources/
│       │       ├── application.properties
│       │       └── db/migration/V1__init_schema.sql
│       └── test/java/com/makemytour/
│           ├── MakeMyTourApplicationTests.java
│           └── flightstatus/
│               ├── FlightSimulatorAndNotificationTest.java
│               ├── FlightStatusSecurityIntegrationTest.java
│               └── FlightStatusServiceTest.java
├── frontend/
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── postcss.config.mjs
│   └── src/
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx
│       │   └── flight-status/page.tsx
│       ├── components/
│       │   ├── common/AuthModal.tsx
│       │   └── layout/{Footer,Navbar}.tsx
│       ├── features/
│       │   ├── flight-search/FlightSearchHero.tsx
│       │   ├── flight-status/
│       │   │   ├── components/{FlightStatusDetailCard,FlightTimeline,TrackedFlightCard}.tsx
│       │   │   └── hooks/useFlightStatusPoller.ts
│       │   └── notifications/NotificationCenter.tsx
│       ├── lib/formatters.ts
│       ├── services/{api,authService,flightStatusService}.ts
│       ├── store/{authSlice,flightTrackerSlice,store,StoreProvider}.ts(x)
│       ├── styles/globals.css
│       └── types/index.ts
├── .env.example
├── .gitignore
├── PROJECT_STRUCTURE.md
└── README.md
```
