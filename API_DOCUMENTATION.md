# DormMatch REST API & Real-Time Socket.io Documentation

Welcome to the official developer documentation for the **DormMatch** student housing platform API. This document provides complete specifications for all RESTful endpoints and real-time Socket.io events.

---

## Table of Contents
1. [General Architecture & Base URL](#1-general-architecture--base-url)
2. [Authentication & Authorization](#2-authentication--authorization)
3. [Standard Response & Error Formats](#3-standard-response--error-formats)
4. [API Endpoints Overview](#4-api-endpoints-overview)
5. [Authentication Endpoints (`/api/auth`)](#5-authentication-endpoints-apiauth)
6. [Listings & Room Inventory (`/api/listings`)](#6-listings--room-inventory-apilistings)
7. [Applications & Room Assignments (`/api/applications`)](#7-applications--room-assignments-apiapplications)
8. [Verified Reviews (`/api/reviews`)](#8-verified-reviews-apireviews)
9. [Support & Helpdesk Tickets (`/api/support`)](#9-support--helpdesk-tickets-apisupport)
10. [User Management & Administration (`/api/users`)](#10-user-management--administration-apiusers)
11. [Live Chat REST Endpoints (`/api/chat`)](#11-live-chat-rest-endpoints-apichat)
12. [Real-Time Socket.io Events Specification](#12-real-time-socketio-events-specification)
13. [Health Check (`/api/health`)](#13-health-check-apihealth)

---

## 1. General Architecture & Base URL

- **Backend Runtime**: Node.js & Express.js
- **Persistence**: SQLite with Sequelize ORM (`database.sqlite`)
- **Real-Time Layer**: Socket.io WebSocket server
- **Base URL**:
  - Development Server: `http://localhost:3001`
  - REST API Prefix: `http://localhost:3001/api`
  - WebSocket Server: `http://localhost:3001`

All requests and responses use `application/json` content type with UTF-8 encoding.

---

## 2. Authentication & Authorization

### Bearer Token Authentication
Protected endpoints require an `Authorization` header containing a JSON Web Token (JWT):
```http
Authorization: Bearer <jwt_token>
```

### Role-Based Access Control (RBAC)
The platform defines three distinct user roles:
- **`student`**: Prospective or current university students searching for accommodation, submitting inquiries, managing assigned rooms, chatting with landlords, and rating verified stays.
- **`landlord`**: Property owners and student residence providers posting listings, managing room inventory, reviewing applicant dossiers, assigning rooms, and chatting with applicants.
- **`admin`**: System operators with global access to all listings, user accounts, platform analytics, support tickets, and review moderation.

### Demo Credentials for Quick Testing
| Role | Identifier / Email | Password | User ID |
| :--- | :--- | :--- | :--- |
| **Student** | `lukas.student@univie.ac.at` (or `lukas`) | `password123` | `usr_student_1` |
| **Student** | `sophie.mayer@wu.ac.at` (or `sophie`) | `password123` | `usr_student_2` |
| **Landlord** | `gruber@campusliving-vienna.at` (or `gruber`) | `password123` | `usr_landlord_1` |
| **Landlord** | `h.bauer@mozart-dorm-graz.at` (or `bauer`) | `password123` | `usr_landlord_2` |
| **Admin** | `admin@dormmatch.at` (or `admin`) | `admin` | `usr_admin_1` |

---

## 3. Standard Response & Error Formats

### Success Response Envelope
All successful requests return HTTP status `200` (or `201 Created`) with a JSON object:
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response Envelope
Error responses return standard HTTP error codes (`400`, `401`, `403`, `404`, `500`):
```json
{
  "success": false,
  "message": "Human-readable error explanation",
  "error": "Detailed error context (optional)"
}
```

---

## 4. API Endpoints Overview

| Resource | Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Register a new student or landlord account | Public |
| | `POST` | `/api/auth/login` | Authenticate with email/username and password | Public |
| | `GET` | `/api/auth/me` | Fetch authenticated user profile & preferences | Bearer Token |
| | `PUT` | `/api/auth/me` | Update personal profile data (Stammdaten) | Bearer Token |
| **Listings** | `GET` | `/api/listings` | Filter and list accommodations (city, price, etc.) | Public |
| | `GET` | `/api/listings/:id` | Get comprehensive details of a listing + units | Public |
| | `POST` | `/api/listings` | Publish a new dorm or apartment listing | Landlord, Admin |
| | `PUT` | `/api/listings/:id` | Update listing specifications, photos, amenities | Owner, Admin |
| | `PUT` | `/api/listings/:id/units/:unitId` | Manage individual room unit status/tenancy | Owner, Admin |
| | `DELETE`| `/api/listings/:id` | Remove a listing from marketplace | Owner, Admin |
| **Applications** | `GET` | `/api/applications` | Query student or landlord rental inquiries | Authenticated |
| | `POST` | `/api/applications` | Submit rental inquiry / application for a dorm | Student |
| | `PUT` | `/api/applications/:id/status`| Accept or decline inquiry | Landlord, Admin |
| | `POST` | `/api/applications/:id/assign`| Assign applicant to specific room & set lease | Landlord, Admin |
| | `POST` | `/api/applications/:id/send-documents`| Dispatch tenancy contract & move-in checklist to student email | Student (Assigned), Landlord |
| **Reviews** | `GET` | `/api/reviews/listing/:listingId` | Retrieve verified tenant reviews for a listing | Public |
| | `POST` | `/api/reviews` | Submit verified review for an active tenancy | Student (Verified) |
| | `GET` | `/api/reviews` | List all platform reviews | Admin |
| | `DELETE`| `/api/reviews/:id` | Delete review | Admin |
| **Support** | `GET` | `/api/support` | List support tickets (with status & category filters)| Authenticated |
| | `POST` | `/api/support` | Submit a new helpdesk ticket | Authenticated |
| | `PUT` | `/api/support/:id/reply` | Staff reply or user follow-up on ticket | Authenticated |
| | `PUT` | `/api/support/:id/status`| Change ticket status (`open`, `in_progress`, `resolved`)| Admin |
| **Users** | `GET` | `/api/users` | List platform users with filter/search | Admin |
| | `GET` | `/api/users/stats` | Platform-wide KPIs & inventory metrics | Admin |
| | `GET` | `/api/users/:id` | Get user details by ID | Admin |
| | `POST` | `/api/users` | Create user directly | Admin |
| | `PUT` | `/api/users/:id` | Update user role, email, verification | Admin |
| | `PUT` | `/api/users/:id/verify` | Toggle landlord/student verified badge | Admin |
| | `DELETE`| `/api/users/:id` | Delete user account | Admin |
| | `POST` | `/api/users/reset` | Reset & re-seed SQLite demo database | Admin |
| **Chat** | `GET` | `/api/chat/conversations` | Get user's conversation threads + unread badges | Authenticated |
| | `GET` | `/api/chat/messages/:convId` | Get message history and mark thread as read | Authenticated |
| | `POST` | `/api/chat/messages` | Send message (REST fallback for Socket.io) | Authenticated |
| | `PUT` | `/api/chat/messages/:convId/read` | Mark all messages in conversation as read | Authenticated |
| | `GET` | `/api/chat/unread-count` | Retrieve total unread live messages count | Authenticated |
| | `POST` | `/api/chat/translate` | Translate incoming chat messages to English via DeepL API | Authenticated |
| **Health** | `GET` | `/api/health` | Server uptime & status check | Public |

---

## 5. Authentication Endpoints (`/api/auth`)

### 5.1 Register Account
`POST /api/auth/register`

Creates a new student or landlord account.

#### Request Body
```json
{
  "name": "Sarah Jenkins",
  "email": "sarah.jenkins@uni-graz.at",
  "password": "securepassword123",
  "role": "student",
  "phone": "+43 664 1234567",
  "university": "University of Graz",
  "studyProgram": "MSc Computer Science",
  "semester": 1
}
```

#### Response `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "usr_1793021946410_a8bc",
    "name": "Sarah Jenkins",
    "email": "sarah.jenkins@uni-graz.at",
    "role": "student",
    "phone": "+43 664 1234567",
    "university": "University of Graz",
    "studyProgram": "MSc Computer Science",
    "semester": 1,
    "verified": false,
    "avatar": "https://images.unsplash.com/..."
  }
}
```

---

### 5.2 Log In
`POST /api/auth/login`

Authenticates credentials using email or username.

#### Request Body
```json
{
  "identifier": "lukas.weber@univie.ac.at",
  "password": "password"
}
```

#### Response `200 OK`
```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "usr_student_1",
    "name": "Lukas Weber",
    "email": "lukas.weber@univie.ac.at",
    "role": "student",
    "university": "University of Vienna",
    "studyProgram": "Informatics",
    "semester": 3,
    "verified": true,
    "avatar": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80"
  }
}
```

---

### 5.3 Get Current User Profile
`GET /api/auth/me`

Retrieves the authenticated profile using the JWT token.

#### Headers
```http
Authorization: Bearer <token>
```

#### Response `200 OK`
```json
{
  "success": true,
  "user": {
    "id": "usr_student_1",
    "name": "Lukas Weber",
    "email": "lukas.weber@univie.ac.at",
    "role": "student",
    "university": "University of Vienna",
    "studyProgram": "Informatics",
    "semester": 3,
    "phone": "+43 664 1122334",
    "bio": "MSc Computer Science student at Uni Vienna looking for quiet accommodation.",
    "verified": true
  }
}
```

---

### 5.4 Update Profile (Stammdaten)
`PUT /api/auth/me`

Updates personal details, contact data, academic information, or landlord business data.

#### Headers
```http
Authorization: Bearer <token>
```

#### Request Body
```json
{
  "name": "Lukas Weber",
  "phone": "+43 664 9988776",
  "university": "TU Wien",
  "studyProgram": "Software Engineering",
  "semester": 4,
  "bio": "Enjoys bouldering, coding, and clean shared flats."
}
```

#### Response `200 OK`
```json
{
  "success": true,
  "message": "Profile updated successfully.",
  "user": {
    "id": "usr_student_1",
    "name": "Lukas Weber",
    "phone": "+43 664 9988776",
    "university": "TU Wien",
    "studyProgram": "Software Engineering",
    "semester": 4,
    "bio": "Enjoys bouldering, coding, and clean shared flats."
  }
}
```

---

## 6. Listings & Room Inventory (`/api/listings`)

### 6.1 List Accommodations
`GET /api/listings`

Search and filter student dormitories, studios, and shared flats across Austria.

#### Query Parameters
| Parameter | Type | Example | Description |
| :--- | :--- | :--- | :--- |
| `city` | string | `Vienna` | Filter by Austrian city (`Vienna`, `Graz`, `Linz`, `Salzburg`, `Innsbruck`) |
| `type` | string | `dorm_room` | `dorm_room`, `studio`, `shared_flat`, `apartment` |
| `maxPrice` | number | `550` | Maximum monthly rent in EUR |
| `minRating` | number | `4.5` | Minimum tenant rating score |
| `search` | string | `Karlsplatz` | Full-text search across titles, locations, and descriptions |
| `landlordId` | string | `usr_landlord_1` | Filter listings managed by a specific landlord |

#### Response `200 OK`
```json
{
  "success": true,
  "count": 12,
  "listings": [
    {
      "id": "listing_2",
      "landlordId": "usr_landlord_1",
      "title": "Bright Room in 2-Person Flat near TU Vienna Karlsplatz",
      "type": "shared_flat",
      "city": "Vienna",
      "address": "Favoritenstraße 14, 1040 Wien",
      "price": 490,
      "deposit": 980,
      "size": 18,
      "availableFrom": "2026-11-01",
      "rating": 4.8,
      "reviewCount": 14,
      "verified": true,
      "images": [
        "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80"
      ],
      "amenities": ["High-Speed Wi-Fi", "Fully Furnished", "Washing Machine", "Elevator"],
      "landlord": {
        "id": "usr_landlord_1",
        "name": "Campus Living Vienna (Mr. Gruber)",
        "email": "gruber@campusliving-vienna.at",
        "company": "Campus Living Real Estate GmbH",
        "avatar": "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80"
      },
      "units": [
        {
          "id": "unit_l2_1",
          "unitNumber": "Room 1 (South)",
          "floor": "2nd Floor",
          "status": "rented",
          "tenantName": "Julian Eder",
          "monthlyRent": 490
        },
        {
          "id": "unit_l2_2",
          "unitNumber": "Room 2 (Garden View)",
          "floor": "2nd Floor",
          "status": "available",
          "monthlyRent": 490
        }
      ]
    }
  ]
}
```

---

### 6.2 Get Listing Detail
`GET /api/listings/:id`

Retrieves full metadata, units inventory, landlord verification, and booking calendar for an accommodation.

#### Response `200 OK`
```json
{
  "success": true,
  "listing": {
    "id": "listing_2",
    "title": "Bright Room in 2-Person Flat near TU Vienna Karlsplatz",
    "description": "Spacious student room directly opposite TU Vienna. All utility expenses and 500 Mbit/s fiber internet are fully included in the price.",
    "price": 490,
    "city": "Vienna",
    "units": [ ... ],
    "landlord": { ... }
  }
}
```

---

### 6.3 Create Accommodation Listing
`POST /api/listings`

Publishes a new listing with optional predefined room units.

#### Headers
```http
Authorization: Bearer <token>
```

#### Request Body
```json
{
  "title": "Modern Single Studio at Smartments Graz",
  "type": "studio",
  "city": "Graz",
  "address": "Waagner-Biro-Straße 105, 8020 Graz",
  "price": 540,
  "deposit": 1080,
  "size": 22,
  "availableFrom": "2026-10-01",
  "description": "High-standard studio with private kitchenette, ensuite bathroom, and gym access.",
  "amenities": ["Private Kitchenette", "Ensuite Bathroom", "Study Lounge", "Bicycle Storage"],
  "images": [
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
  ],
  "units": [
    { "unitNumber": "Studio 101", "floor": "1st Floor", "status": "available" },
    { "unitNumber": "Studio 102", "floor": "1st Floor", "status": "available" }
  ]
}
```

#### Response `201 Created`
```json
{
  "success": true,
  "message": "Listing published successfully.",
  "listing": {
    "id": "listing_1793021946410",
    "title": "Modern Single Studio at Smartments Graz",
    "city": "Graz",
    "price": 540,
    "units": [ ... ]
  }
}
```

---

### 6.4 Update Listing
`PUT /api/listings/:id`

Updates listing specifications. Only the property landlord owner or an administrator may update the listing.

#### Request Body
```json
{
  "price": 520,
  "availableFrom": "2026-11-01",
  "description": "Updated price: Now €520 all-inclusive for winter semester."
}
```

---

### 6.5 Manage Room Unit in Inventory
`PUT /api/listings/:id/units/:unitId`

Allows landlords to update the tenancy status of an individual room within a property (e.g., mark as occupied, update lease dates, or vacate).

#### Request Body
```json
{
  "status": "rented",
  "tenantName": "Lukas Weber",
  "rentedFrom": "2026-11-01",
  "rentedUntil": "2027-04-30",
  "contractPeriod": "Semester (6 Months)"
}
```

#### Response `200 OK`
```json
{
  "success": true,
  "message": "Unit updated successfully.",
  "listing": { ... }
}
```

---

## 7. Applications & Room Assignments (`/api/applications`)

### 7.1 List Applications
`GET /api/applications`

Retrieves applications filtered by student or landlord.

#### Query Parameters
- `studentId`: Filter inquiries submitted by a student.
- `landlordId`: Filter inquiries received by a landlord.
- `status`: Optional filter (`pending`, `accepted`, `rejected`).

#### Response `200 OK`
```json
{
  "success": true,
  "count": 1,
  "applications": [
    {
      "id": "app_demo_1",
      "listingId": "listing_2",
      "studentId": "usr_student_1",
      "landlordId": "usr_landlord_1",
      "status": "accepted",
      "moveInDate": "2026-11-01",
      "message": "Enrolled in MSc Computer Science at TU Wien. Looking for a quiet room.",
      "unitNumber": "Room 2 (Garden View)",
      "leaseStartDate": "2026-11-01",
      "leaseEndDate": "2027-04-30",
      "contractPeriod": "Semester (6 Months)",
      "monthlyRent": 490,
      "student": {
        "id": "usr_student_1",
        "name": "Lukas Weber",
        "email": "lukas.weber@univie.ac.at",
        "phone": "+43 664 1122334"
      },
      "listing": {
        "id": "listing_2",
        "title": "Bright Room in 2-Person Flat near TU Vienna Karlsplatz",
        "city": "Vienna",
        "address": "Favoritenstraße 14, 1040 Wien"
      }
    }
  ]
}
```

---

### 7.2 Submit Application / Rental Inquiry
`POST /api/applications`

Students apply for a dorm or room listing.

#### Request Body
```json
{
  "listingId": "listing_2",
  "studentId": "usr_student_1",
  "moveInDate": "2026-11-01",
  "message": "Hello Mr. Gruber, I am interested in moving into Room 2 for the winter semester.",
  "contractPeriod": "Semester (6 Months)"
}
```

#### Response `201 Created`
```json
{
  "success": true,
  "message": "Application submitted successfully.",
  "application": {
    "id": "app_1793022141316",
    "status": "pending",
    "listingId": "listing_2",
    "studentId": "usr_student_1"
  }
}
```

---

### 7.3 Assign Room & Confirm Lease
`POST /api/applications/:id/assign`

Landlord accepts an applicant and assigns them to a specific room unit, synchronizing the property inventory.

#### Request Body
```json
{
  "unitId": "unit_l2_2",
  "unitNumber": "Room 2 (Garden View)",
  "leaseStartDate": "2026-11-01",
  "leaseEndDate": "2027-04-30",
  "contractPeriod": "Semester (6 Months)",
  "monthlyRent": 490
}
```

#### Response `200 OK`
```json
{
  "success": true,
  "message": "Room assigned and lease confirmed successfully.",
  "application": {
    "id": "app_demo_1",
    "status": "accepted",
    "unitNumber": "Room 2 (Garden View)",
    "monthlyRent": 490
  }
}
```

---

### 7.4 Update Inquiry Status
`PUT /api/applications/:id/status`

Landlord or Admin updates the processing status of an application (e.g. declining an inquiry).

#### Request Body
```json
{
  "status": "rejected"
}
```

#### Response `200 OK`
```json
{
  "success": true,
  "message": "Application status updated to rejected.",
  "application": {
    "id": "app_demo_1",
    "status": "rejected"
  }
}
```

---

### 7.5 Tenancy Documents & Move-In Checklist Dispatch
`POST /api/applications/:id/send-documents` (Client Simulation & Workflow)

Enables students with an assigned room (`status: "accepted"`) or landlords to trigger delivery of the official rental agreement contract and move-in inspection checklist directly to the student's registered email address.

#### Interactive Client Delivery Workflow
In the **My Dorm & Room Assignment** view (`ApplicationsView.jsx`), once a student has been assigned a specific room unit, two quick action buttons are available:
- **`Send me the Contract`**: Requests the official rental tenancy contract containing lease duration dates, unit designation, and monthly rent terms.
- **`Send me the checklist`**: Requests the standardized Austrian move-in handover protocol (Übernahmeprotokoll / Einzugs-Checkliste) to check room inventory, meter readings, and room condition.

#### Immediate User Feedback
Clicking either button triggers real-time visual feedback:
1. An inline confirmation alert renders beneath the actions:
   `Email with all data has been send to {email}`
   *(where `{email}` is dynamically resolved to the current logged-in user's email, e.g. `lukas.student@univie.ac.at`)*
2. A global toast notification pops up with the identical confirmation text.

#### API Specification (Roadmap Endpoint)
```http
POST /api/applications/:id/send-documents
Authorization: Bearer <token>
```

##### Request Body
```json
{
  "documentType": "contract",
  "recipientEmail": "lukas.student@univie.ac.at"
}
```

##### Response `200 OK`
```json
{
  "success": true,
  "message": "Email with all data has been send to lukas.student@univie.ac.at",
  "dispatchedAt": "2026-11-18T09:41:00.000Z",
  "documentType": "contract",
  "recipient": "lukas.student@univie.ac.at"
}
```

---

## 8. Verified Reviews (`/api/reviews`)

### 8.1 Get Reviews for Listing
`GET /api/reviews/listing/:listingId`

Fetches verified tenant feedback and star ratings for a property.

#### Response `200 OK`
```json
{
  "success": true,
  "count": 2,
  "reviews": [
    {
      "id": "rev_demo_1",
      "listingId": "listing_2",
      "studentId": "usr_student_1",
      "authorName": "Lukas W.",
      "rating": 5,
      "comment": "Outstanding location next to TU Karlsplatz. The fiber internet was rock solid and Mr. Gruber was always responsive.",
      "verifiedStay": true,
      "createdAt": "2026-09-15T10:00:00.000Z"
    }
  ]
}
```

---

### 8.2 Create Verified Review
`POST /api/reviews`

Submits a verified review. The backend validates that the student holds an accepted lease.

#### Headers
```http
Authorization: Bearer <token>
```

#### Request Body
```json
{
  "listingId": "listing_2",
  "applicationId": "app_demo_1",
  "rating": 5,
  "comment": "Super clean building, friendly flatmates, and fair deposit return!"
}
```

#### Response `201 Created`
```json
{
  "success": true,
  "message": "Review submitted successfully.",
  "review": {
    "id": "rev_1793022201948",
    "rating": 5,
    "verifiedStay": true
  }
}
```

---

## 9. Support & Helpdesk Tickets (`/api/support`)

### 9.1 List Tickets
`GET /api/support`

Lists tickets with role-based scoping:
- **Admin**: Views all system tickets.
- **Students / Landlords**: Views only their own submitted tickets.

#### Query Parameters
- `status`: Filter by `open`, `in_progress`, or `resolved`.
- `category`: Filter by `booking`, `verification`, `landlord_inquiry`, `technical`, `billing`.
- `search`: Filter by keyword in title, message, or user name.
- `userId`: Filter by specific user ID.

#### Response `200 OK`
```json
{
  "success": true,
  "count": 1,
  "stats": {
    "total": 3,
    "open": 1,
    "in_progress": 1,
    "resolved": 1
  },
  "tickets": [
    {
      "id": "tkt_17930114001",
      "ticketNumber": "TICK-1001",
      "userId": "usr_student_1",
      "userName": "Lukas Weber",
      "userEmail": "lukas.weber@univie.ac.at",
      "userRole": "student",
      "category": "booking",
      "subject": "Room contract confirmation for TU Wien semester",
      "message": "Hello support, I have accepted the room offer from Campus Living. Could you verify when the Meldezettel registration form will be sent?",
      "status": "in_progress",
      "priority": "normal",
      "adminReply": "Hello Lukas, your landlord will hand out the signed Meldezettel on move-in day.",
      "repliedAt": "2026-10-26T10:15:00.000Z",
      "repliedByName": "DormMatch Support Team (Admin)",
      "createdAt": "2026-10-26T09:00:00.000Z"
    }
  ]
}
```

---

### 9.2 Create Support Ticket
`POST /api/support`

Submits an inquiry to the DormMatch support team.

#### Request Body
```json
{
  "category": "verification",
  "subject": "Student ID verification inquiry",
  "message": "I uploaded my university certificate of enrollment for TU Wien. Please verify my account badge.",
  "priority": "normal"
}
```

#### Response `201 Created`
```json
{
  "success": true,
  "message": "Support ticket created successfully.",
  "ticket": {
    "id": "tkt_1793022401948",
    "ticketNumber": "TICK-1004",
    "status": "open",
    "subject": "Student ID verification inquiry"
  }
}
```

---

### 9.3 Reply to Ticket
`PUT /api/support/:id/reply`

Allows support staff to reply to a ticket, automatically updating ticket status to `in_progress`.

#### Request Body
```json
{
  "adminReply": "We have reviewed your certificate and verified your student account badge.",
  "status": "resolved"
}
```

---

## 10. User Management & Administration (`/api/users`)

### 10.1 List Users
`GET /api/users`

Lists all platform users with filtering capabilities.

#### Query Parameters
- `role`: Filter by `student`, `landlord`, or `admin`.
- `search`: Filter by name or email.
- `verified`: `true` or `false`.

---

### 10.2 Platform Statistics
`GET /api/users/stats`

Returns aggregated business and platform metrics.

#### Response `200 OK`
```json
{
  "success": true,
  "stats": {
    "totalUsers": 12,
    "totalStudents": 6,
    "totalLandlords": 4,
    "totalAdmins": 2,
    "verifiedUsers": 10,
    "totalListings": 12,
    "activeTenancies": 8,
    "openInquiries": 4
  }
}
```

---

### 10.3 Reset Demo Database
`POST /api/users/reset`

Restores the SQLite database to its seeded demo state with verified students, landlords, listings, inquiries, tickets, and chat threads.

#### Response `200 OK`
```json
{
  "success": true,
  "message": "SQLite database reset and re-seeded successfully with Students, Landlords, and Admins."
}
```

---

## 11. Live Chat REST Endpoints (`/api/chat`)

These endpoints provide persistent storage and history loading for live chat threads.

### 11.1 List User Conversations
`GET /api/chat/conversations?userId=:userId`

Lists all conversation threads for a user with the latest message snippet and unread badges.

#### Response `200 OK`
```json
{
  "success": true,
  "count": 1,
  "conversations": [
    {
      "conversationId": "conv_usr_landlord_1_usr_student_1_listing_2",
      "listingId": "listing_2",
      "listingTitle": "Bright Room in 2-Person Flat near TU Vienna Karlsplatz",
      "otherUser": {
        "id": "usr_landlord_1",
        "name": "Campus Living Vienna (Mr. Gruber)",
        "role": "landlord",
        "avatar": "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80"
      },
      "lastMessage": {
        "id": "msg_demo_3",
        "text": "When can we do the contract signing?",
        "senderId": "usr_student_1",
        "senderName": "Lukas Weber",
        "createdAt": "2026-10-26T11:16:13.594Z",
        "read": true
      },
      "unreadCount": 0
    }
  ]
}
```

---

### 11.2 Get Message History
`GET /api/chat/messages/:conversationId?userId=:userId`

Loads full chronological message history for a conversation thread. Any unread messages addressed to the requesting `userId` are automatically marked as `read: true`.

#### Response `200 OK`
```json
{
  "success": true,
  "conversationId": "conv_usr_landlord_1_usr_student_1_listing_2",
  "count": 3,
  "messages": [
    {
      "id": "msg_demo_1",
      "conversationId": "conv_usr_landlord_1_usr_student_1_listing_2",
      "senderId": "usr_student_1",
      "senderName": "Lukas Weber",
      "senderRole": "student",
      "receiverId": "usr_landlord_1",
      "receiverName": "Campus Living Vienna (Mr. Gruber)",
      "message": "Hello Mr. Gruber, I am interested in Room 2. Is fiber internet included?",
      "read": true,
      "createdAt": "2026-10-25T11:00:00.000Z"
    }
  ]
}
```

---

### 11.3 Send Message (HTTP Fallback)
`POST /api/chat/messages`

Sends a message via REST when WebSockets are unavailable.

#### Request Body
```json
{
  "conversationId": "conv_usr_landlord_1_usr_student_1_listing_2",
  "senderId": "usr_student_1",
  "senderName": "Lukas Weber",
  "senderRole": "student",
  "receiverId": "usr_landlord_1",
  "receiverName": "Campus Living Vienna (Mr. Gruber)",
  "receiverRole": "landlord",
  "listingId": "listing_2",
  "listingTitle": "Bright Room in 2-Person Flat near TU Vienna Karlsplatz",
  "message": "Thank you! I have confirmed my application."
}
```

---

### 11.4 Get Unread Messages Count
`GET /api/chat/unread-count?userId=:userId`

Returns the total count of unread messages waiting for a user across all conversation channels.

#### Response `200 OK`
```json
{
  "success": true,
  "unreadCount": 2
}
```

---

### 11.5 Translate Chat Messages (DeepL API)
`POST /api/chat/translate`

Proxies message translation requests to the DeepL REST API (`v2/translate`), translating incoming chat messages to English (`EN-US` by default). Automatically selects `api-free.deepl.com` when the configured `DEEPL_API_KEY` ends with `:fx`.

#### Request Body
```json
{
  "texts": [
    "Hallo! Ist das Zimmer ab Oktober noch frei?",
    "Ja, die Miete beträgt 490 Euro inklusive Betriebskosten."
  ],
  "targetLang": "EN-US"
}
```

#### Response `200 OK`
```json
{
  "success": true,
  "targetLang": "EN-US",
  "translations": [
    {
      "text": "Hello! Is the room still available from October?",
      "detectedSourceLang": "DE"
    },
    {
      "text": "Yes, the rent is 490 euros including operating costs.",
      "detectedSourceLang": "DE"
    }
  ]
}
```

---

## 12. Real-Time Socket.io Events Specification

Real-time live messaging is powered by **Socket.io**. The server handles channel rooms, typing states, message broadcasting, and push notifications.

### Connection Handshake
- **URL**: `http://localhost:3001`
- **Transports**: `['websocket', 'polling']`

```javascript
import { io } from 'socket.io-client';
const socket = io('http://localhost:3001', { autoConnect: true });
```

---

### Client-to-Server Events (Emitted by Client)

#### 1. `join_user`
Registers the client into their personal notification channel room.
- **Payload**: `{ "userId": "usr_landlord_1" }`
- **Effect**: Joins Socket.io room `user_${userId}`. The user receives real-time toast alerts for incoming messages regardless of active page.

#### 2. `join_conversation`
Subscribes the client to an active chat window thread.
- **Payload**: `{ "conversationId": "conv_usr_landlord_1_usr_student_1_listing_2" }`
- **Effect**: Joins Socket.io room `conversation_${conversationId}`.

#### 3. `leave_conversation`
Unsubscribes from the thread room when the modal is closed or user switches chat partners.
- **Payload**: `{ "conversationId": "conv_usr_landlord_1_usr_student_1_listing_2" }`

#### 4. `send_message`
Sends a message to the conversation thread.
- **Payload**:
```json
{
  "conversationId": "conv_usr_landlord_1_usr_student_1_listing_2",
  "senderId": "usr_student_1",
  "senderName": "Lukas Weber",
  "senderRole": "student",
  "senderAvatar": "https://images.unsplash.com/...",
  "receiverId": "usr_landlord_1",
  "receiverName": "Campus Living Vienna (Mr. Gruber)",
  "receiverRole": "landlord",
  "listingId": "listing_2",
  "listingTitle": "Bright Room in 2-Person Flat near TU Vienna Karlsplatz",
  "message": "Hello, is the room available for viewing this Friday?"
}
```
- **Callback**: Returns `(response) => { success: true, message: { ... } }`.
- **Effect**: Persists message to SQLite database, broadcasts `new_message` to the thread room, and emits `message_notification` to the receiver's personal user room.

#### 5. `mark_read`
Notifies that messages have been seen.
- **Payload**: `{ "conversationId": "...", "userId": "usr_landlord_1" }`

#### 6. `typing`
Broadcasts live typing indicator.
- **Payload**:
```json
{
  "conversationId": "...",
  "userId": "usr_student_1",
  "userName": "Lukas",
  "isTyping": true
}
```

---

### Server-to-Client Events (Listened by Client)

#### 1. `new_message`
Received by all participants currently inside `conversation_${conversationId}`.
- **Payload**: Full `ChatMessage` object including `id`, `message`, `senderId`, `read`, and `createdAt`.

#### 2. `message_notification`
Sent specifically to `user_${receiverId}` when a new message arrives from another user.
- **Payload**:
```json
{
  "conversationId": "conv_usr_landlord_1_usr_student_1_listing_2",
  "senderId": "usr_student_1",
  "senderName": "Lukas Weber",
  "message": "Hello, is the room available for viewing this Friday?",
  "listingTitle": "Bright Room in 2-Person Flat near TU Vienna Karlsplatz"
}
```

#### 3. `user_typing`
Received when partner begins or stops typing.
- **Payload**: `{ "userId": "usr_student_1", "userName": "Lukas", "isTyping": true }`

#### 4. `conversation_read`
Received when the partner opens the conversation and marks messages read.
- **Payload**: `{ "conversationId": "...", "userId": "usr_landlord_1" }`

---

## 13. Health Check (`/api/health`)

`GET /api/health`

Verifies backend server operational status.

#### Response `200 OK`
```json
{
  "status": "UP",
  "timestamp": "2026-10-26T14:46:14.000Z",
  "environment": "development"
}
```

---

*Documentation maintained by DormMatch Core Engineering Team.*
