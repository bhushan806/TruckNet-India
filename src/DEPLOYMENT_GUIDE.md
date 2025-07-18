# TruckNet India - Production Deployment Guide

This document outlines the key steps required to transition the TruckNet India application from its current pilot-ready state to a full-scale, production-ready deployment suitable for real customers.

The current application is a robust prototype that successfully demonstrates all core features. The following checklist details the primary areas where simulated or placeholder functionality needs to be replaced with live, production-grade systems.

---

## 1. Data Integration: From Simulation to Live Data

The most critical step is to replace all simulated data with real-time data from your backend and external services.

-   **[ ] Live GPS Tracking Integration:**
    -   **Current State:** Truck locations on all maps (Fleet Dashboard, Driver Portal, Customer Portal) are simulated and update on a simple timer.
    -   **Production Task:** Integrate with a real GPS tracking provider or hardware API. The backend will need to receive live coordinate data from trucks in the field and stream these updates to the frontend to display on the maps.

-   **[ ] Connect to Live Firestore Collections:**
    -   **Current State:** Many pages use hardcoded, static data arrays for demonstration (e.g., `sampleOrders`, `sampleInvoices`, `liveTrucks`).
    -   **Production Task:** Replace all static data arrays with real-time queries to your Firestore database. This applies to:
        -   Customer Order History (`/customer-portal/order-history`)
        -   Customer Invoices (`/customer-portal/invoices`)
        -   Driver Trips (`/driver-portal/my-trips`)
        -   Live Truck Status Table (`/fleet-dashboard`)
        -   Driver Earnings & Safety Scores (`/driver-portal`)
        -   Financial Reports (`/fleet-dashboard/financial-reports`)

-   **[ ] Convert E-commerce & Compliance to Firestore:**
    -   **Current State:** The E-commerce Marketplace and parts of the Compliance Document management use the browser's `localStorage`.
    -   **Production Task:** While Compliance has been partially moved to Firestore, ensure all data persistence for adding vehicles (marketplace) and managing documents is fully migrated to Firestore so data is centralized and shared across all users.

---

## 2. Functionality: Activating Placeholder Actions

Many UI elements are currently placeholders to demonstrate the application's scope. These need to be connected to backend logic.

-   **[ ] Implement Full CRUD for Drivers & Vehicles:**
    -   **Current State:** You can add and delete drivers/vehicles, but "Edit" and "View Full Profile" actions are placeholders.
    -   **Production Task:** Build the forms and Firestore update logic for editing existing driver and vehicle records. Create detailed profile/view pages.

-   **[ ] Activate All Buttons and Actions:**
    -   **Current State:** Numerous buttons trigger a "coming soon" notification (e.g., "Contact Seller," "Download Invoice," "Open Support Ticket," "Export as CSV").
    -   **Production Task:** Implement the backend logic for each of these features, such as generating PDFs, integrating with a support system, and creating data export functions.

---

## 3. AI & Scalability: Enhancing Intelligence

The AI tools are functional but need to be connected to larger, dynamic datasets to be effective at scale.

-   **[ ] Scale the AI Load Matcher:**
    -   **Current State:** The "AI Load Matcher" (`findMatchingLoads` flow) operates on a small, hardcoded list of available loads.
    -   **Production Task:** Modify the Genkit flow to query your live Firestore database of available shipments/loads instead of the static array. The AI's effectiveness will depend on the quality and volume of real data it can access.

-   **[ ] User Onboarding and KYC:**
    -   **Current State:** User signup is simple, and there are no verification processes. The "Verified Badge" is a UI concept.
    -   **Production Task:** Implement a proper Know Your Customer (KYC) process for drivers and customers. This would involve document uploads (e.g., license, business registration) and an admin-side verification workflow. Upon successful verification, a `isVerified: true` flag could be set in the user's Firestore profile.

---

## 4. Security & Performance

-   **[ ] Harden Firestore Security Rules:**
    -   **Current State:** The Firestore rules are likely permissive for development (`allow read, write: if true;`).
    -   **Production Task:** Write detailed and strict Firestore security rules (`firestore.rules`) to ensure users can only read and write data they are authorized to access (e.g., a driver can only see their own trips, a customer can only see their own orders). This is a critical security step.

-   **[ ] Performance Optimization:**
    -   **Current State:** The app performs well with sample data.
    -   **Production Task:** Test the application with large amounts of data in Firestore. Implement query pagination, data indexing in `firestore.indexes.json`, and other optimization strategies as needed to ensure the app remains fast and responsive at scale.
