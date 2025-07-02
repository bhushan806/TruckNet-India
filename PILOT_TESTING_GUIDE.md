
# AI TruckNet - Application Details & Pilot Guide

Welcome to the AI TruckNet Pilot Program! This document provides a comprehensive overview of the application, its features, and instructions for testing. Your feedback is crucial for helping us build the best AI-powered logistics platform.

**Version:** Pilot 1.0.0
**Testing Period:** [Start Date] - [End Date]

---

## 1. Introduction & Technology

AI TruckNet is a futuristic Transportation Management System (TMS) designed to streamline logistics operations through a suite of powerful, role-based portals and AI-driven tools.

**Technology Stack:**
*   **Framework:** Next.js with React (App Router)
*   **UI Components:** ShadCN UI
*   **Styling:** Tailwind CSS
*   **Artificial Intelligence:** Google's models via Genkit
*   **Database (for full MVP):** Firebase Firestore
*   **Authentication:** Firebase Auth

---

## 2. Core Features

- **Role-Based Access:** Specialized dashboards for Admins, Fleet Managers, Drivers, and Customers.
- **AI-Powered Tools:** Includes an AI Route Optimizer and a Trip Summary Generator.
- **Fleet Management:** Tools to manage drivers and vehicles.
- **Driver Portal:** A dedicated space for drivers to manage trips and view performance.
-   **Customer Portal:** A self-service portal for customers to track shipments and manage orders.
-   **Vehicle Marketplace:** An e-commerce portal for buying and selling new/used trucks.
-   **Internationalization (i18n):** Supports English, Hindi, Spanish, and French.

---

## 3. User Roles & Test Accounts

You can log in with pre-defined accounts or sign up for a new one.

-   **Admin Role (App Owner):**
    -   Email: `admin@trucknet.pilot`
    -   Password: `password123`
-   **Operator Role (Fleet Manager):**
    -   Email: `operator@trucknet.pilot`
    -   Password: `password123`
-   **Driver Role:**
    -   Email: `driver1@trucknet.pilot`
    -   Password: `password123`
-   **New User Signup:**
    -   Use the **Signup** page to create new "Customer" or "Driver" accounts.

---

## 4. Portal & Feature Breakdown

### 4.1. Homepage (`/homepage`)
This is the main landing page, providing an overview of the application's features and navigation to the different portals.

### 4.2. AI Assistant Hub (`/`)
This is the central hub for AI-powered tools.

-   **AI Route Optimizer Tab:**
    -   **Function:** Enter an origin, destination, and truckload weight. The AI will suggest an optimized route.
    -   **Inputs:** Origin, Destination, Weight, Vehicle Type, Traffic/Weather Conditions (optional manual input).
    -   **Output:** A detailed suggestion including waypoints, estimated time/fuel, and a justification for the chosen route.
-   **Generate Trip Summary Tab:**
    -   **Function:** Fill in trip details (driver, cargo, distance, etc.). The AI generates a professional, structured summary.
    -   **Output:** A summary with a title, key highlights, and notes on efficiency.

### 4.3. Fleet Dashboard (`/fleet-dashboard`)
This is the command center for Admins and Operators.

-   **Key Metrics:** View statistics for total trucks, on-road vehicles, maintenance status, etc. (Static sample data).
-   **Live Truck Status:** A table showing a sample of live truck activities.
-   **Live Truck Tracking Map:** A simulated map showing a truck's location.
-   **Sub-Pages (Accessible via buttons):**
    -   **Manage Drivers (`/fleet-dashboard/drivers`):** View a list of drivers. Use the "Add New Driver" button to add a new driver. *Data is saved to your browser's local storage for the pilot.*
    -   **Manage Vehicles (`/fleet-dashboard/vehicles`):** View a list of vehicles. Use the "Add New Vehicle" button to add a new vehicle. *Data is saved to your browser's local storage for the pilot.*
    -   **Compliance Docs (`/fleet-dashboard/compliance`):** View and manage sample compliance documents. "Upload New Document" saves to local storage.
    -   **Financial Reports & Find New Drivers:** These pages display static, sample data for demonstration.

### 4.4. Driver Portal (`/driver-portal`)
A dedicated portal for registered drivers.

-   **Profile:** Displays static profile information for a sample driver.
-   **My Trips (`/driver-portal/my-trips`):** Shows a list of sample trips.
-   **Earnings Tracker & Safety Score:** These sections display static, sample data.
-   **My Current Location Map:** A simulated map showing the driver's assigned truck location.

### 4.5. Customer Portal (`/customer-portal`)
A self-service portal for shipping customers.

-   **Dashboard:** Shows an overview of account info, quick actions, and a simulated live shipment map.
-   **Order History (`/customer-portal/order-history`):** Lists sample past and current orders.
-   **Manage Invoices (`/customer-portal/invoices`):** Displays a list of sample invoices with different statuses.
-   **Book New Shipment (`/customer-portal/book-shipment`):** A functional form to simulate booking a new shipment. No data is saved, but a confirmation toast is shown.

### 4.6. E-commerce Portal (`/ecommerce-portal`)
A marketplace for buying and selling vehicles.

-   **Functionality:** View a grid of sample trucks for sale.
-   **List a Vehicle:** Use the "List Your Vehicle" button to open a form. Submitting the form will add the new truck to the list. *Data is saved to your browser's local storage.*
-   **View Details:** Click "View Details" on any truck to see a detailed modal view.

### 4.7. Admin Panel (`/admin`)
A high-level overview for the app owner. For the pilot, this panel is primarily for demonstration and its actions are simulated.

-   **Functionality:** Shows cards for User Management, System Settings, Analytics, and Data Export. Clicking the buttons will show a "coming soon" notification.

---

## 5. Key Pilot Phase Information

-   **Data Storage:** To ensure a fast and responsive experience, most "add" functionalities (like adding drivers, vehicles, or marketplace listings) save data to your browser's `localStorage`, NOT a live database. This means the data is persistent on your machine but not shared with other users. Other pages use static, built-in sample data.
-   **Real-time Features:** Real-time GPS tracking and live ETA calculations are **simulated**. Truck locations on maps do not update automatically.
-   **Placeholder Actions:** Many "Edit," "Delete," or "View Full Profile" buttons are placeholders. They will trigger a "coming soon" notification toast to indicate where future functionality will be.
-   **Language Switching:** Use the language buttons in the footer of any page within the main app shell to switch between English, Hindi, Spanish, and French.

---

## 6. Reporting Bugs & Feedback

Please provide feedback on:
*   **Bugs:** Anything that doesn't work as expected, error messages, crashes.
*   **Usability:** Is the app easy to understand and use? Is any part confusing?
*   **Performance:** Does the app feel slow or unresponsive at any point?
*   **Feature Suggestions:** Any ideas for new features or improvements.

**How to Report:**
*   **Preferred:** [Link to your feedback form/system]
*   **Alternative:** Email to `feedback@example.com`

When reporting a bug, please include:
1.  Your **Role** (Admin, Operator, Driver, etc.).
2.  **Steps to Reproduce** the bug.
3.  **Expected Behavior** vs. **Actual Behavior**.
4.  **Screenshots** or screen recordings if possible.

---

Thank you for participating in the AI TruckNet Pilot Program!
