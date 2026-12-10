# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Attendees** in Bishkek looking for something to do this week: concerts, meetups, workshops, sport, parties, lectures. They browse the listing, get a free ticket in one click and show its QR code at the door.
- **Organizers** who publish events, watch registrations fill up, see the attendee list and check tickets in at the entrance.
- **Administrators** who manage all user accounts.
- **Evaluators at a university project defense** (confirmed): the site must look like a real product and also make every graded feature easy to demonstrate in a 5 to 10 minute walkthrough.

## Product Purpose

EventHub is a city event listing with electronic tickets. Success: a visitor finds an event, registers, receives the ticket by email and is let in by QR code; an organizer runs the whole event lifecycle from the site.

## Positioning

The ticket is the product: registration, email delivery, QR check-in at the door and the attendee list are one connected flow, not just a list of announcements.

## Operating Context

- Final course project. Graded requirements that must stay visible in the UI: JWT login and registration with Gmail email verification, CRUD over user data (admin panel), Docker + cloud (AWS EC2) deployment, Express backend, React frontend, two-factor authentication (TOTP), PostgreSQL.
- Demonstrated live on a laptop, then possibly deployed to AWS.

## Capabilities and Constraints

- Roles: user (Участник), organizer (Организатор), admin (Администратор). Organizer role is chosen at sign-up.
- Event categories: concert, meetup, sport, workshop, party, other. Events have title, description, category, location, start time, capacity, optional image URL.
- Tickets: one per user per event, UUID code with QR, statuses active / used; organizers check in by code.
- Stack is fixed: React 19 + Vite + React Router 7, Express 5, PostgreSQL. Plain CSS (no UI framework).
- Interface language: Russian (confirmed).

## Brand Commitments

- Name: **EventHub** (confirmed, keep).
- Demo content is set in **Bishkek** (confirmed, keep).

## Evidence on Hand

- Six demo events in `backend/scripts/seed-demo.js`, labelled as demo. No real photos, partners, attendance numbers or testimonials exist; none may be invented.

## Product Principles

1. The ticket flow is the hero: every screen should make the path to a ticket, or to checking one in, obvious.
2. Every graded feature is reachable in two clicks from where it is demonstrated.
3. Honest content: demo data is labelled as demo, no fake numbers or reviews.
4. Works on a phone at the door as well as on a laptop at the defense.
