# DormMatch System Architecture & Developer Guide

Welcome to the internal engineering and architectural documentation for **DormMatch**. This document explains the system design, modular breakdown, design decisions ("why what was built"), communication flows, and extension guidelines so that any new developer can understand, maintain, and expand the codebase immediately.

---

## Table of Contents
1. [Platform Vision & Core Principles](#1-platform-vision--core-principles)
2. [High-Level System Architecture](#2-high-level-system-architecture)
3. [Technology Stack & Architectural Rationale](#3-technology-stack--architectural-rationale)
4. [Backend Architecture (`/server`)](#4-backend-architecture-server)
   - [Object-Oriented Layering (Controller-Service-Repository)](#41-object-oriented-layering-controller-service-repository)
   - [Database Schema & Entity Relationships](#42-database-schema--entity-relationships)
   - [Real-Time Socket.io Architecture](#43-real-time-socketio-architecture)
   - [Security & Authentication Middleware](#44-security--authentication-middleware)
5. [Frontend Architecture (`/client`)](#5-frontend-architecture-client)
   - [Component Hierarchy & Responsibilities](#51-component-hierarchy--responsibilities)
   - [State Management & Routing](#52-state-management--routing)
   - [Service Layer (`api.js` & `socketService.js`)](#53-service-layer-apijs--socketservicejs)
   - [CSS Design System & Design Tokens](#54-css-design-system--design-tokens)
6. [Key Communication Flows (Step-by-Step)](#6-key-communication-flows-step-by-step)
   - [Flow A: Student Inquires, Landlord Assigns Room & Student Requests Tenancy Documents](#flow-a-student-inquires-landlord-assigns-room--student-requests-tenancy-documents)
   - [Flow B: Real-Time Live Chat via Socket.io](#flow-b-real-time-live-chat-via-socketio)
   - [Flow C: Verified Stay Review Lifecycle](#flow-c-verified-stay-review-lifecycle)
   - [Flow D: Helpdesk Support Ticket & Admin Reply](#flow-d-helpdesk-support-ticket--admin-reply)
7. [Developer Onboarding: How to Extend DormMatch](#7-developer-onboarding-how-to-extend-dormmatch)
   - [Adding a New Database Model](#71-adding-a-new-database-model)
   - [Adding a New REST Endpoint](#72-adding-a-new-rest-endpoint)
   - [Adding a New Real-Time Socket Event](#73-adding-a-new-real-time-socket-event)
   - [Adding a New Frontend Component or View](#74-adding-a-new-frontend-component-or-view)
8. [Environment Configuration & Running Locally](#8-environment-configuration--running-locally)

---

## 1. Platform Vision & Core Principles

DormMatch addresses the fragmented, intransparent student housing market in Austria (Vienna, Graz, Linz, Salzburg, and Innsbruck). Typical problems students face include outdated listings, hidden operating costs, lack of verification, and communication delays.

DormMatch was designed around **four architectural pillars**:
1. **Verified Housing & Transparent Pricing**: All prices are all-inclusive (Warmmiete including high-speed internet, heating, and building operating costs). Landlords and accommodation operators must provide room inventory specifications.
2. **Synchronized Room & Tenancy Management with Onboarding Delivery**: A dorm listing is not just an advertisement; it contains live room units (`units`). When a landlord accepts a student and assigns them to Room 2, the listing inventory immediately reflects the updated occupancy, and the tenant gains access to private room assignment specs and automated onboarding paperwork (rental contract and move-in checklist).
3. **Instant Real-Time Communication**: Prospective tenants and landlords communicate through a persistent, low-latency live chat powered by **Socket.io**, complete with unread badges, typing indicators, and background toast notifications.
4. **Verified Tenant Reviews**: Only students who hold an accepted, confirmed lease for a specific property can submit verified reviews, preventing astroturfing and fake ratings.

---

## 2. High-Level System Architecture

DormMatch follows a modern, decoupled client-server architecture:

```mermaid
graph TD
    subgraph Browser Client (Vite + React 19)
        App[App.jsx - Root State & Router]
        Nav[Navbar.jsx - Search & Unread Badges]
        Feed[MarketplaceFeed.jsx - DormFinder]
        Detail[ListingDetailModal.jsx - Dorm Details & Reviews]
        Chat[LiveChatModal.jsx - Resizable Messenger]
        AppView[ApplicationsView.jsx - Landlord & Student Dashboards]
        Profile[ProfileView.jsx - Stammdaten & Helpdesk]
        Admin[AdminDashboard.jsx - Platform KPIs & Moderation]
        
        APIService[api.js - Central REST Singleton]
        SocketService[socketService.js - Socket.io Client]
    end

    subgraph Node.js Backend (Express 5 + Socket.io 4)
        HTTPServer[Node.js HTTP Server - port 3001]
        SocketServer[Socket.io WebSocket Manager]
        ExpressApp[Express REST API Router]
        
        AuthMW[authMiddleware.js - JWT & RBAC]
        Controllers[OOP Controllers - User, Listing, App, Review, Chat]
        Services[Business Logic Services]
        Repositories[Data Access Repositories]
    end

    subgraph Storage Layer
        SequelizeORM[Sequelize ORM 6]
        SQLiteDB[(SQLite Database - database.sqlite)]
    end

    %% Communication connections
    App --> APIService
    App --> SocketService
    APIService -->|HTTP REST: /api/*| ExpressApp
    SocketService <-->|Bidirectional WebSockets: Port 3001| SocketServer

    ExpressApp --> AuthMW --> Controllers --> Services --> Repositories --> SequelizeORM --> SQLiteDB
    SocketServer <-->|Persist & Read Messages| SequelizeORM
```

---

## 3. Technology Stack & Architectural Rationale

| Layer | Technology | Version | Rationale & Design Decision |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React | 19.x | Component-driven declarative UI, React Hooks (`useState`, `useEffect`, `useRef`), and Portals (`createPortal` for responsive mobile drawers). |
| **Build Tool & Bundler** | Vite | 8.x | Near-instant Hot Module Replacement (HMR), optimized Rollup production builds, and native ES modules without build lag. |
| **Icons** | Lucide React | 1.x | Modern, tree-shakeable vector icons with consistent stroke weight. |
| **Styling** | Vanilla CSS Design System | Custom | Designed from scratch with CSS variables (design tokens), smooth transitions, glassmorphism, and dynamic height resizers. Avoids Tailwind configuration bloat and guarantees 100% control over layout behavior. |
| **Real-Time Transport** | Socket.io | 4.8.x | Automatic reconnection, transport fallback (WebSocket -> long-polling), and room-based pub/sub multiplexing (`user_${userId}`, `conversation_${conversationId}`). |
| **Backend Runtime** | Node.js + Express | 5.x | Asynchronous event loop, lightweight footprint, and shared language (JavaScript) across full stack. Express 5 provides improved async error handling. |
| **ORM & Database** | Sequelize + SQLite | 6.x | Embedded database (`database.sqlite`) requires zero installation/Docker overhead, ideal for portability and rapid evaluation, while Sequelize provides strict schemas, migrations, relations, and query safety. |
| **Security & Auth** | JWT + bcryptjs | 9.x / 3.x | Stateless Bearer token authentication with salted password hashing (work factor 10) for robust security. |

---

## 4. Backend Architecture (`/server`)

The backend is structured into clear, decoupled layers following the **Controller-Service-Repository (CSR)** pattern:

```
server/
├── src/
│   ├── config/             # Database connection & Sequelize instance
│   ├── controllers/        # HTTP controllers (handle req, res, status codes)
│   ├── database/           # DatabaseSeeder.js (automated schema sync & Austrian demo data)
│   ├── middlewares/        # authMiddleware.js (JWT validation & role guards)
│   ├── models/             # Sequelize data models & association definitions
│   ├── repositories/       # Data access layer (abstracts SQL/Sequelize operations)
│   ├── routes/             # Express route definitions mapped to controllers
│   ├── services/           # Business logic layer (validation, rules, calculations)
│   ├── sockets/            # socketManager.js (Socket.io event handlers and rooms)
│   ├── app.js              # Express app setup, CORS, and route mounting
│   └── server.js           # HTTP server initialization and Socket.io binding
├── database.sqlite         # SQLite database file
└── package.json
```

### 4.1 Object-Oriented Layering (Controller-Service-Repository)

1. **Routes (`src/routes/`)**: Pure route declarations that map URIs to controller methods and attach authentication middlewares.
2. **Controllers (`src/controllers/`)**: Extract HTTP parameters (`req.params`, `req.query`, `req.body`), validate basic inputs, invoke the corresponding service method, and format the JSON response envelope (`{ success: true, ... }`).
3. **Services (`src/services/`)**: Enforce business logic, authorization rules (e.g., verifying that a student has an accepted application before permitting a review), calculating aggregates, and managing cross-entity transactions.
4. **Repositories (`src/repositories/`)**: Encapsulate Sequelize ORM queries (`findAndCountAll`, `create`, `update`, `destroy`) with eager-loading (`include`).
5. **Models (`src/models/`)**: Define database schemas, column data types, default values, and Sequelize associations (`hasMany`, `belongsTo`).

---

### 4.2 Database Schema & Entity Relationships

The relational model is managed in `src/models/index.js`:

```mermaid
erDiagram
    User ||--o{ Listing : "owns / manages (as Landlord)"
    User ||--o{ Application : "submits (as Student)"
    User ||--o{ Review : "writes (as Verified Tenant)"
    User ||--o{ SupportTicket : "files (as User)"
    Listing ||--o{ Application : "receives"
    Listing ||--o{ Review : "accumulates"
    Listing ||--o{ ChatMessage : "referenced in"
    Application ||--o| Review : "qualifies"

    User {
        string id PK
        string email UK
        string password
        string name
        string role "student | landlord | admin"
        string phone
        string university
        string studyProgram
        string company
        boolean verified
        string avatar
    }

    Listing {
        string id PK
        string landlordId FK
        string title
        string type "dorm_room | studio | shared_flat | apartment"
        string city
        string address
        number price
        number deposit
        number size
        json units "Array of room inventory objects"
        json amenities
        json images
        number rating
        number reviewCount
        boolean verified
    }

    Application {
        string id PK
        string listingId FK
        string studentId FK
        string landlordId FK
        string status "pending | accepted | rejected"
        string moveInDate
        string message
        string unitNumber
        string leaseStartDate
        string leaseEndDate
        number monthlyRent
    }

    Review {
        string id PK
        string listingId FK
        string studentId FK
        string authorName
        number rating "1 to 5"
        string comment
        boolean verifiedStay
    }

    SupportTicket {
        string id PK
        string ticketNumber UK "TICK-1001"
        string userId FK
        string userName
        string userEmail
        string userRole
        string category "booking | verification | landlord_inquiry | technical | billing"
        string subject
        string message
        string status "open | in_progress | resolved"
        string adminReply
    }

    ChatMessage {
        string id PK
        string conversationId "conv_{id1}_{id2}_{listingId}"
        string senderId FK
        string senderName
        string receiverId FK
        string receiverName
        string listingId FK
        string message
        boolean read
    }
```

---

### 4.3 Real-Time Socket.io Architecture

Socket.io runs on the same HTTP server port (3001) as Express, sharing connection resources:

1. **Personal User Rooms (`user_${userId}`)**:
   - When a user logs in, the client emits `join_user`.
   - The user joins their personal room `user_${userId}`.
   - Any time a new message is sent to this user, the server emits `message_notification` to `user_${receiverId}`. This allows instant toast notifications and unread badge updates across the app regardless of which tab the user is viewing.
2. **Conversation Rooms (`conversation_${conversationId}`)**:
   - When a user opens the Live Chat modal, the client emits `join_conversation`.
   - Both the student and landlord enter the same room.
   - Emitting `send_message` broadcasts `new_message` to everyone in the room and persists the message to SQLite.
3. **Deterministic Conversation ID Scheme**:
   - `conv_${sortedUserIds[0]}_${sortedUserIds[1]}_${listingId || 'general'}`
   - Sorting user IDs guarantees that both participants always generate the exact same conversation ID regardless of who initiates the chat.

---

### 4.4 Security & Authentication Middleware

Defined in `src/middlewares/authMiddleware.js`:
- `verifyToken`: Extracts `Authorization: Bearer <token>`, verifies JWT signature with `JWT_SECRET`, attaches decoded payload to `req.user`.
- `optionalAuth`: Checks for Bearer token; if present, verifies and attaches user; if absent, allows the request to proceed as an unauthenticated guest.
- `requireAdmin`: Ensures `req.user.role === 'admin'`; returns `403 Forbidden` otherwise.
- `requireLandlord`: Ensures `req.user.role === 'landlord'` or `'admin'`.

---

## 5. Frontend Architecture (`/client`)

The frontend is a single-page application (SPA) built with React 19 and Vite.

### 5.1 Component Hierarchy & Responsibilities

```
client/src/
├── components/
│   ├── Navbar.jsx               # Global header, search input, unread badge, mobile drawer portal
│   ├── MarketplaceFeed.jsx      # DormFinder feed with city filters, search, and listing cards
│   ├── ListingDetailModal.jsx   # Dorm detail modal, room inventory breakdown, reviews, Chat CTA
│   ├── LiveChatModal.jsx        # 2-column Socket.io messenger with draggable height resizer & DeepL English auto-translation for incoming messages
│   ├── ApplicationsView.jsx     # Dual-mode dashboard: Landlord Tenancy Management vs Student "My Dorm & Room Assignment" (Room specs, landlord contacts, verified review launcher, and Contract & Checklist email dispatch)
│   ├── ProfileView.jsx          # User Stammdaten settings & integrated Helpdesk Support system
│   ├── AdminDashboard.jsx       # Executive KPIs, user accounts CRUD, verification toggle, tickets
│   ├── AuthModal.jsx            # Authentication modal with 1-click demo accounts
│   ├── CreateListingModal.jsx   # Multi-step listing creation & room units setup
│   ├── ApplyModal.jsx           # Rental application modal with move-in date & message
│   └── ReviewModal.jsx          # Verified tenant review submission modal
├── services/
│   ├── api.js                   # Central REST client abstraction
│   └── socketService.js         # Socket.io connection manager and event helpers
├── index.css                    # Design system, CSS tokens, responsive styles, animations
├── App.jsx                      # Root conductor, tab router, modal coordinator, socket toast listener
└── main.jsx                     # Vite React entry point
```

---

### 5.2 State Management & Routing

DormMatch uses a lightweight, robust routing mechanism without heavy router dependencies:
- **Tab State (`activeTab`)**: Synchronized with browser history via `window.history.pushState` and `popstate` event listeners (`/`, `/applications`, `/management`, `/profile`).
- **Global Toast Notification State**: Handled in `App.jsx`, providing non-intrusive feedback for actions (e.g., successful applications, logins, incoming live chat messages).
- **Unread Chat Counter (`unreadChatCount`)**: Maintained in `App.jsx`, initialized via REST (`api.chat.getUnreadCount`), and updated in real-time by Socket.io `message_notification` events.

---

### 5.3 Service Layer (`api.js` & `socketService.js`)

#### `api.js`
All backend communication flows through namespaced methods:
```javascript
import { api } from './services/api';

// Example usages:
await api.auth.login({ identifier, password });
await api.listings.getAll({ city: 'Vienna', maxPrice: 600 });
await api.applications.assignRoom(appId, { unitId, leaseStartDate, monthlyRent });
await api.chat.getMessages(conversationId, { userId });
```
Automatically handles authentication token injection from `localStorage.getItem('dormmatch_token')`.

#### `socketService.js`
Maintains a singleton `io` client connection and provides typed helper methods:
- `initSocketUser(userId)`: Connects and joins personal notification room.
- `joinChatConversation(conversationId)`: Subscribes to chat thread.
- `emitChatMessage(messageData, callback)`: Dispatches message over WebSocket.
- `emitTyping(conversationId, userId, userName, isTyping)`: Dispatches typing status.
- `emitMarkRead(conversationId, userId)`: Synchronizes read status.

---

### 5.4 CSS Design System & Design Tokens

Defined in `client/src/index.css`:
- **Color Palette Tokens**:
  - Primary: Deep Indigo/Blue (`--primary-600: #4f46e5`, `--primary-700: #4338ca`)
  - Accent/Role Green: Verified Student & Tenancy (`--role-student: #10b981`)
  - Accent/Role Purple: Verified Landlord & Inventory (`--role-landlord: #8b5cf6`)
  - Danger/Alert: Real-time Badges & Declined states (`--danger-500: #ef4444`)
- **Interactive Resizer (`.chat-input-resizer`)**:
  - The live chat textarea features a custom horizontal drag handle (`cursor: row-resize`).
  - Users can drag vertically to resize the message input from 40px up to 220px, with double-click reset to default (48px).
- **Responsive Portals**:
  - The mobile navigation drawer is rendered using `createPortal` directly into `document.body` to eliminate z-index and header clipping issues.

---

## 6. Key Communication Flows (Step-by-Step)

### Flow A: Student Inquires, Landlord Assigns Room & Student Requests Tenancy Documents

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Feed as MarketplaceFeed
    participant Detail as ListingDetailModal
    participant Apply as ApplyModal
    participant Server as Express Backend
    participant DB as SQLite DB
    actor Landlord
    participant Dash as ApplicationsView (Landlord)
    participant StudentDash as ApplicationsView (Student)

    Student->>Feed: Browse listings in Vienna
    Feed->>Detail: Open listing details
    Detail->>Apply: Click "Apply / Book Room"
    Student->>Apply: Submit move-in date & message
    Apply->>Server: POST /api/applications
    Server->>DB: Application.create({ status: 'pending' })
    Server-->>Apply: 201 Created

    Note over Landlord,Dash: Landlord logs in and opens Tenancy Management
    Dash->>Server: GET /api/applications?landlordId=...
    Server-->>Dash: Return applications with pending count
    Landlord->>Dash: Click "Assign Room & Confirm Lease"
    Dash->>Server: POST /api/applications/:id/assign
    Server->>DB: Application.update({ status: 'accepted', unitNumber: 'Studio 101' })
    Server->>DB: Update listing units inventory status to 'rented'
    Server-->>Dash: 200 OK (Synchronized)
    
    Note over Student,StudentDash: Student opens "My Dorm & Room Assignment"
    StudentDash->>Server: GET /api/applications?studentId=...
    Server-->>StudentDash: Returns accepted application (activeTenancy)
    Note over StudentDash: Displays confidential room assignment, lease terms & landlord info
    Student->>StudentDash: Clicks "Send me the Contract" / "Send me the checklist"
    Note over StudentDash: Immediately triggers email delivery feedback:
    StudentDash-->>Student: Displays inline confirmation & toast notice:<br/>"Email with all data has been send to {email}"
```

---

### Flow B: Real-Time Live Chat via Socket.io

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant ChatModal as LiveChatModal (Student)
    participant SocketServer as Socket.io Server (Port 3001)
    participant DB as SQLite DB
    participant LandlordApp as App.jsx (Landlord)
    participant LandlordChat as LiveChatModal (Landlord)

    Student->>ChatModal: Types message & presses Enter
    ChatModal->>SocketServer: emit('send_message', payload)
    SocketServer->>DB: ChatMessage.create({ read: false })
    SocketServer->>ChatModal: Ack callback (message added to view)
    
    alt Landlord is in the same chat thread
        SocketServer->>LandlordChat: emit('new_message', savedMessage)
        Note over LandlordChat: Bubble appears instantly in active chat window
    else Landlord is browsing elsewhere
        SocketServer->>LandlordApp: emit('message_notification', notificationData)
        Note over LandlordApp: Toast notification pops up & Navbar badge increments!
    end
```

---

### Flow C: Verified Stay Review Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant AppView as ApplicationsView (My Residence)
    participant RevModal as ReviewModal
    participant Server as Express Backend
    participant DB as SQLite DB
    participant Feed as MarketplaceFeed

    Student->>AppView: Views confirmed tenancy
    AppView->>RevModal: Clicks "Rate Accommodation (Verified Review)"
    Student->>RevModal: Submits 5-star rating & review comment
    RevModal->>Server: POST /api/reviews
    Note over Server: Server checks Application: verifies student held active lease!
    Server->>DB: Review.create({ verifiedStay: true })
    Server->>DB: Recalculate listing.rating and reviewCount
    Server-->>RevModal: 201 Created
    Note over Feed: Listing card now displays updated score & verified tenant review!
```

---

### Flow D: Helpdesk Support Ticket & Admin Reply

```mermaid
sequenceDiagram
    autonumber
    actor User as Student / Landlord
    participant Profile as ProfileView (Helpdesk Tab)
    participant Server as Express Backend
    participant DB as SQLite DB
    actor Admin
    participant AdminDash as AdminDashboard (Support Tickets)

    User->>Profile: Submits inquiry ("Meldezettel form assistance")
    Profile->>Server: POST /api/support
    Server->>DB: SupportTicket.create({ ticketNumber: 'TICK-1004', status: 'open' })
    Server-->>Profile: 201 Created
    
    Admin->>AdminDash: Opens Support Tickets view
    AdminDash->>Server: GET /api/support
    Server-->>AdminDash: Returns all tickets with open/resolved KPIs
    Admin->>AdminDash: Types reply and marks "in_progress" or "resolved"
    AdminDash->>Server: PUT /api/support/:id/reply
    Server->>DB: SupportTicket.update({ adminReply, status: 'resolved' })
    Server-->>AdminDash: 200 OK
    Note over User: User refreshes Profile -> sees official reply with resolution status!
```

---

## 7. Developer Onboarding: How to Extend DormMatch

### 7.1 Adding a New Database Model

1. **Create the Model File**: Create `server/src/models/NewEntity.js`:
   ```javascript
   const { DataTypes } = require('sequelize');
   const { database } = require('../config/database');

   const NewEntity = database.define('new_entities', {
     id: { type: DataTypes.STRING, primaryKey: true },
     name: { type: DataTypes.STRING, allowNull: false },
     metadata: { type: DataTypes.JSON, defaultValue: {} }
   }, { timestamps: true });

   module.exports = NewEntity;
   ```
2. **Register Associations**: In `server/src/models/index.js`, import `NewEntity` and define relations (`User.hasMany(NewEntity)`, etc.).
3. **Register in Model Registry**: Add `NewEntity` to the `modelRegistry` array in `index.js`.
4. **Seed Demo Data**: In `server/src/database/DatabaseSeeder.js`, add a seeding function (`seedNewEntities()`) called during startup.

---

### 7.2 Adding a New REST Endpoint

Follow the **Route -> Controller -> Service -> Repository** pattern:

1. **Repository (`src/repositories/NewRepository.js`)**:
   ```javascript
   const { NewEntity } = require('../models');
   class NewRepository {
     async findById(id) { return await NewEntity.findByPk(id); }
   }
   module.exports = new NewRepository();
   ```
2. **Service (`src/services/NewService.js`)**:
   ```javascript
   const newRepository = require('../repositories/NewRepository');
   class NewService {
     async getItem(id) {
       const item = await newRepository.findById(id);
       if (!item) throw new Error('Item not found');
       return item;
     }
   }
   module.exports = new NewService();
   ```
3. **Controller (`src/controllers/NewController.js`)**:
   ```javascript
   const newService = require('../services/NewService');
   class NewController {
     async getById(req, res) {
       try {
         const item = await newService.getItem(req.params.id);
         return res.json({ success: true, item });
       } catch (err) {
         return res.status(404).json({ success: false, message: err.message });
       }
     }
   }
   module.exports = new NewController();
   ```
4. **Route & App Mounting**: Add route in `src/routes/newRoutes.js` and mount `app.use('/api/new', newRoutes)` in `src/app.js`.

---

### 7.3 Adding a New Real-Time Socket Event

1. **Server Listener**: In `server/src/sockets/socketManager.js`, add the event inside `io.on('connection', (socket) => { ... })`:
   ```javascript
   socket.on('custom_event', async (data) => {
     // Process data, persist to DB if needed
     io.to(`conversation_${data.conversationId}`).emit('custom_event_broadcast', data);
   });
   ```
2. **Client Helper**: In `client/src/services/socketService.js`, expose an emitter:
   ```javascript
   export const emitCustomEvent = (payload) => {
     socket.emit('custom_event', payload);
   };
   ```
3. **Component Listener**: In your React component, listen via `socket.on`:
   ```javascript
   useEffect(() => {
     const handler = (data) => { /* handle update */ };
     socket.on('custom_event_broadcast', handler);
     return () => socket.off('custom_event_broadcast', handler);
   }, []);
   ```

---

### 7.4 Adding a New Frontend Component or View

1. **Component**: Create your component in `client/src/components/MyNewView.jsx`.
2. **Design System**: Use CSS classes and tokens from `client/src/index.css` (e.g., `btn btn-primary`, `badge`, `form-input`, `stat-card`).
3. **API Integration**: Invoke methods via `api.*` from `client/src/services/api.js`.
4. **App Wiring**: Add your view in `client/src/App.jsx` and add navigation in `client/src/components/Navbar.jsx`.

---

## 8. Environment Configuration & Running Locally

### Backend (`/server`)
- Default Port: `3001`
- Optional `.env` variables:
  ```env
  PORT=3001
  JWT_SECRET=dormmatch_dev_jwt_secret_key_2026
  NODE_ENV=development
  DEEPL_API_KEY=your_deepl_api_key_here
  ```
- Start command: `npm run dev`

### Frontend (`/client`)
- Default Port: `5173`
- Optional `.env` variables:
  ```env
  VITE_API_URL=http://localhost:3001/api
  VITE_SOCKET_URL=http://localhost:3001
  ```
- Start command: `npm run dev`
- Production build: `npm run build`

---

*Authored by the DormMatch Engineering Pair Programming Team.*
