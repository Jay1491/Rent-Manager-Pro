# PG Rent Manager – Owner App
## Tech Stack
- Frontend: React Native
- Backend: Supabase (PostgreSQL + Auth + Edge Functions + Storage)
- WhatsApp Integration: Meta Cloud API
- Hosting: Supabase Cloud

---

# 1. Project Overview

Owner-side mobile app to:
- Manage multiple PGs by location
- Add/manage tenants
- Track rent payments
- Auto-send WhatsApp reminders
- View revenue dashboard & reports

---

# 2. Development Phases

---

# Phase 1 – Project Setup

## 1.1 Frontend Setup (React Native)

- [ ] Initialize React Native project
- [ ] Setup TypeScript
- [ ] Install required packages:
  - React Navigation
  - Supabase JS Client
  - Axios
  - React Hook Form
  - Zustand or Redux (state management)
  - Date-fns
- [ ] Create folder structure:
  - /screens
  - /components
  - /services
  - /store
  - /utils
  - /hooks

---

## 1.2 Backend Setup (Supabase)

- [ ] Create Supabase project
- [ ] Setup environment variables
- [ ] Enable Email/Password authentication
- [ ] Configure Row Level Security (RLS)
- [ ] Create database schema
- [ ] Setup Edge Functions for:
  - Monthly Reminder Cron
  - WhatsApp Message Sender

---

# Phase 2 – Database Design

## 2.1 Tables

### owners
- id (uuid, primary key)
- name
- email
- created_at

### pgs
- id (uuid)
- owner_id (fk)
- name
- location
- created_at

### room_types
- id (uuid)
- pg_id (fk)
- type (AC / Non-AC / Hall)
- capacity
- rent_options (jsonb)
- created_at

### tenants
- id (uuid)
- pg_id (fk)
- room_type_id (fk)
- name
- phone
- rent_amount
- joining_date
- due_day
- security_deposit
- status (active / left)
- created_at

### payments
- id (uuid)
- tenant_id (fk)
- month
- year
- amount
- status (paid / unpaid / partial / late)
- payment_date
- payment_mode
- created_at

---

# Phase 3 – Authentication Module

## Tasks

- [ ] Owner Registration
- [ ] Owner Login
- [ ] Persist session
- [ ] Logout
- [ ] Protect private routes
- [ ] Profile screen

---

# Phase 4 – PG Management Module

## Features

- [ ] Add PG
- [ ] Edit PG
- [ ] Delete PG
- [ ] List all PGs
- [ ] Add Room Types
- [ ] Edit Room Type
- [ ] Delete Room Type

## UI Screens

- PG List Screen
- Add/Edit PG Screen
- Room Type Management Screen

---

# Phase 5 – Tenant Management Module

## Features

- [ ] Add Tenant
- [ ] Edit Tenant
- [ ] Mark Tenant as Left
- [ ] Delete Tenant
- [ ] List Tenants by PG
- [ ] Search Tenant
- [ ] Filter by:
  - PG
  - Status
  - Payment Status

## UI Screens

- Tenant List Screen
- Add/Edit Tenant Screen
- Tenant Detail Screen

---

# Phase 6 – Payment Management Module

## Features

- [ ] Auto-generate monthly payment records
- [ ] Mark payment as:
  - Paid
  - Partial
  - Late
- [ ] Add payment mode
- [ ] View payment history
- [ ] Monthly filter

## UI Screens

- Payment Overview Screen
- Tenant Payment History Screen

---

# Phase 7 – WhatsApp Reminder System

## 7.1 WhatsApp Integration

- [ ] Setup Meta WhatsApp Cloud API
- [ ] Approve message template
- [ ] Create Edge Function:
  - sendReminder(tenant_id)

---

## 7.2 Reminder Logic

### Manual Reminder
- Owner selects tenant
- Click "Send Reminder"
- Trigger Edge Function

### Automatic Reminder
- Setup Cron Job (28th every month)
- Fetch all unpaid tenants
- Send WhatsApp reminder

---

## Reminder Template Example

"Hi {{Name}},
Your rent of ₹{{Amount}} for {{Month}} is due.
Please make payment on time.
– {{PG Name}}"

---

# Phase 8 – Dashboard Module

## Dashboard Cards

- [ ] Total PGs
- [ ] Total Active Tenants
- [ ] Expected Revenue (Current Month)
- [ ] Collected Revenue
- [ ] Pending Amount
- [ ] Late Payments

## Charts

- [ ] Monthly Revenue Trend
- [ ] Occupancy Rate

---

# Phase 9 – Reports Module

## Features

- [ ] Filter by Month
- [ ] Filter by PG
- [ ] Export CSV
- [ ] Generate PDF
- [ ] Revenue summary

---

# Phase 10 – Notifications & Automation

- [ ] Push Notification Setup
- [ ] Payment Confirmation Notification
- [ ] Reminder Sent Confirmation

---

# Phase 11 – Testing

## Functional Testing
- [ ] Add PG
- [ ] Add Tenant
- [ ] Payment Update
- [ ] Reminder Send
- [ ] Dashboard Accuracy

## Edge Cases
- [ ] Duplicate phone numbers
- [ ] Tenant moved PG
- [ ] Partial payment
- [ ] API failure retry logic

---

# Phase 12 – Security

- [ ] Enable Row Level Security
- [ ] Restrict owner data access
- [ ] Validate phone format
- [ ] Secure environment variables
- [ ] Prevent duplicate monthly payment records

---

# Phase 13 – Deployment

## Backend
- [ ] Deploy Supabase Edge Functions
- [ ] Setup Cron Job

## Frontend
- [ ] Build Android APK
- [ ] Build iOS version
- [ ] Environment config for production

---

# Phase 14 – Post MVP Enhancements

- [ ] Online UPI Payment Link
- [ ] Expense Tracking
- [ ] Profit Calculation
- [ ] Late Fine Auto Calculation
- [ ] Multi-owner support
- [ ] Tenant App
- [ ] Document Upload

---

# Estimated Timeline (Solo Developer)

Week 1:
- Setup + DB + Auth

Week 2:
- PG + Tenant Module

Week 3:
- Payment + Dashboard

Week 4:
- WhatsApp Automation + Reports

Week 5:
- Testing + Deployment

---

# Deliverables

- Mobile App (React Native)
- Supabase Backend
- WhatsApp Reminder Automation
- Revenue Dashboard
- Exportable Reports
- Production Ready Build

---

# MVP Completion Checklist

- [ ] Owner Login
- [ ] PG Management
- [ ] Tenant Management
- [ ] Payment Tracking
- [ ] Auto WhatsApp Reminder
- [ ] Revenue Dashboard
- [ ] Report Export

---

END OF DOCUMENT