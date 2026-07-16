# Retraced - Lost and Found Portal

Retraced is a complete, production-ready full-stack web application built for cataloging lost and found items, suggesting matching properties, and letting users communicate to verify claims.

---

## Technical Stack

- **Backend**: Java 21, Spring Boot 3.3.1, Spring Security (Stateless JWT, Role-Based Access Controls), Spring Data JPA, Hibernate, Maven.
- **Frontend**: React.js 18, React Router DOM 6, Axios, Lucide Icons, Vanilla CSS with curated HSL design tokens, responsive layout, animations, and Dark Mode.
- **Database**: MySQL (Production profile, auto-creates database) / H2 In-Memory (Zero-config development fallback).
- **Libraries**:
  - `ZXing` (2D Barcode generation representing QR codes)
  - `LibrePDF/OpenPDF` (PDF report exports)

---

## Directory Structure

```text
lost and found/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/lostandfound/          # Spring Boot layered classes
│       │   ├── config/                     # MVC configs, data seeding
│       │   ├── controller/                 # REST Controller layer
│       │   ├── dto/                        # Transfer objects
│       │   ├── entity/                     # Hibernate database mappings
│       │   ├── exception/                  # Error handling and advice
│       │   ├── repository/                 # Data access layer
│       │   ├── security/                   # JWT filters, UserDetails
│       │   ├── service/                    # Core business logic rules
│       │   └── util/                       # PDF exports and QR code utilities
│       └── resources/
│           └── application.properties      # MySQL / H2 variables config
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx                        # Entrypoint bootstrap
│       ├── App.jsx                         # Shell router & layouts
│       ├── index.css                       # Color design tokens & variables
│       ├── components/                     # Reusable layout UI blocks
│       ├── context/                        # Theme, Auth and Toast contexts
│       └── pages/                          # Landing, Search, Dashboards, Chats
└── README.md
```

---

## Seed Credentials (Auto-Generated on Startup)

Upon starting, the database seeder automatically creates roles, item categories, and the following accounts if empty:

| Role | Username | Password |
|---|---|---|
| **Admin** | `admin@lostandfound.com` | `adminpassword` |
| **Standard User** | `user@lostandfound.com` | `userpassword` |

---

## Getting Started

### 1. Database Setup
The application is pre-configured to use **MySQL**.
- Ensure a MySQL server is running on `localhost:3306`.
- Connection credentials used are username: `root`, password: `` (empty).
- The schema `lost_and_found` is created automatically on start.

#### Zero-Setup Fallback (H2)
If you want to run the portal immediately without a MySQL installation:
1. Open `backend/src/main/resources/application.properties`.
2. Comment out the MySQL configuration block.
3. Uncomment the H2 configuration block.

---

### 2. Start the Backend
Execute the following commands in your shell to run the Spring Boot server:
```bash
cd backend
mvn spring-boot:run
```
The server will boot and serve REST API endpoints on `http://localhost:8080`.

---

### 3. Start the Frontend
Execute the following commands in your shell to transpile and run the React app:
```bash
cd frontend
npm install
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## Key Features Implemented

1. **Dashboard Metrics**: Graphs category breakdowns, reunions, and active reports using pure CSS animated visuals.
2. **Item Matching Suggestions**: When a lost item is reported, the system runs a fuzzy comparison engine on approved found listings and schedules match notifications.
3. **Internal Chat**: Secure, direct messaging connecting reporters and claimants.
4. **QR Codes**: Encodes detail links on listing pages for easy scanning.
5. **Claims Review**: Finder approves or rejects incoming claim proof requests.
6. **Moderation Queue**: Admins can approve listings, suspend users, and export CSV/PDF summaries.
