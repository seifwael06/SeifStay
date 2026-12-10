# Thesis Proposal: SeifStay

## Title

Design and Implementation of SeifStay: A Web-Based Hotel Cabin Management System Using Next.js, React, Node.js, and MongoDB

## Abstract

Small hotels and cabin resorts often depend on manual records, spreadsheets, and disconnected communication channels to manage reservations, guest arrivals, room status, payments, and invoices. These methods can cause double bookings, delayed check-ins, poor visibility for staff, and billing errors. This thesis proposes the design and implementation of SeifStay, a web-based Hotel Cabin Management System that centralizes booking management, cabin inventory, customer communication, billing, and QR-based check-in workflows.

The system will be developed using Next.js and React for the user interface, Node.js API routes for server-side functionality, and MongoDB for persistent data storage. The prototype will include guest login and signup, a responsive Airbnb-style homepage, category and guest-count filters, guest checkout, account-based checkout, cash payment, fake credit-card payment, and QR-code generation for contactless check-in. The expected outcome is a practical and scalable prototype that demonstrates how modern web technologies can improve booking and arrival workflows for small hospitality providers.

## Problem Statement

Small accommodation businesses need affordable digital systems that are easier to operate than enterprise property management systems. Manual or semi-manual workflows can lead to inaccurate room availability, inconsistent guest records, slow check-in processes, missing invoices, and weak reporting. The problem addressed by this thesis is the lack of an integrated, web-based system tailored to small hotels and cabin resorts.

## Aim

To design and implement SeifStay, a web-based Hotel Cabin Management System that helps small hotels and cabin resorts manage bookings, cabin inventory, check-ins and check-outs, customer communication, and billing from one platform.

## Objectives

- Analyze existing property management systems and identify functional gaps for small cabin resorts.
- Define user roles, requirements, and system architecture.
- Design MongoDB data models for users, rooms, bookings, and invoices.
- Implement API endpoints for bookings, rooms, and QR check-in validation.
- Build a responsive Next.js and React guest booking website.
- Prepare integration points for email notifications, payment processing, and invoice generation.
- Evaluate the system using functional testing and usability-focused review.

## System Users

- Guest: Searches cabins, makes bookings, pays invoices, receives confirmation emails, and uses QR check-in.
- Property team: Reviews arrivals, validates QR codes, and prepares guest check-ins.

## Functional Requirements

- The system shall allow guests to browse and reserve stays.
- The system shall prevent overlapping bookings for the same cabin.
- The system shall store room details including name, type, rate, capacity, amenities, and status.
- The system shall support login, signup, and guest checkout.
- The system shall generate QR data for contactless check-in.
- The system shall validate QR check-in requests against booking records.
- The system shall track invoice totals and payment status.
- The system shall support transactional email configuration.

## Non-Functional Requirements

- The interface should be responsive across desktop, tablet, and mobile screens.
- The system should keep business data in persistent database storage.
- The API should return clear error messages for invalid booking operations.
- The system should be maintainable through modular models, libraries, and API routes.
- Sensitive credentials should be stored in environment variables.

## Methodology

The project follows an iterative software development methodology. Requirements are gathered first, followed by system design, database modeling, API implementation, interface development, integration of supporting services, and testing. The prototype is refined after each phase to align the implementation with the thesis objectives.

## Monthly Schedule

| Phase | Duration | Work |
| --- | --- | --- |
| Phase 1 | Weeks 1-3 | Research existing systems, define requirements, roles, user stories, architecture, wireframes, data models, and technology choices. |
| Phase 2 | Weeks 4-8 | Build backend API routes for bookings, rooms, users, payments, database schemas, and authentication. |
| Phase 3 | Weeks 9-14 | Build the Next.js interface, homepage search, category filters, guest-count filters, listing cards, login/signup, and checkout flow. |
| Phase 4 | Weeks 15-18 | Integrate payment sandbox, email notifications, invoice delivery, QR generation, and check-in validation. |

## Architecture

The proposed architecture uses a Next.js application as both the front-end and server-side API host. React components render the guest booking views, checkout flow, fake payment form, and QR confirmation. API routes execute server-side business rules such as checking room availability, creating bookings, generating QR codes, and validating check-ins. MongoDB stores users, cabins, bookings, and invoices.

```mermaid
flowchart LR
  Guest["Guest Browser"] --> UI["Next.js React UI"]
  Team["Property Team Browser"] --> UI
  UI --> API["Node.js API Routes"]
  API --> DB["MongoDB"]
  API --> Email["Email Provider"]
  API --> Pay["Payment Gateway"]
  API --> QR["QR Code Service"]
```

## Database Collections

- Users: stores guest accounts.
- Rooms: stores cabin details, prices, capacity, amenities, and room status.
- Bookings: stores reservation dates, guest references, room references, payment status, and QR token.
- Invoices: stores line items, totals, taxes, and invoice payment status.

## Expected Outcome

The final outcome will be a working full-stack prototype and thesis documentation that demonstrate how Next.js, React, Node.js, and MongoDB can be used to build an integrated cabin management platform for small hotels and resorts.
