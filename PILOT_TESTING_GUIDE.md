# AI TruckNet - Pilot Testing Guide

Welcome to the AI TruckNet Pilot Program! Your feedback is crucial for helping us build the best AI-powered logistics platform.

**Version:** Beta 0.1.0
**Testing Period:** [Start Date] - [End Date]

## 1. Getting Started

### Accessing the App:
*   **URL:** [Your Deployed App URL - e.g., from Vercel or Firebase Hosting]
*   **Recommended Browsers:** Latest Chrome, Firefox, or Edge. Mobile access is also available (PWA).

### Test Accounts:
You will be provided with login credentials for different roles. Please test the features relevant to your assigned role.

*   **Admin Role:**
    *   Email: `admin@trucknet.pilot`
    *   Password: `password123`
*   **Operator (Fleet Manager) Role:**
    *   Email: `operator@trucknet.pilot`
    *   Password: `password123`
*   **Driver Role:**
    *   Email: `driver1@trucknet.pilot`
    *   Password: `password123`
    *   (You can sign up for additional driver accounts if needed)

**Important:** For the pilot, user roles are basic. Admins can manage users via the Firebase console. Operators manage fleet data. Drivers access their portal.

## 2. Key Features to Test

### All Roles:
*   **Login/Logout:** Ensure you can log in and log out successfully.
*   **Language Switching:** Test the English/Hindi language switcher (located in the footer). Verify text changes across different pages.
*   **General UI/UX:** Note any visual glitches, confusing layouts, or areas for improvement in user experience.
*   **Responsiveness:** Test on different screen sizes (desktop, tablet, mobile).

### Role: Admin (`admin@trucknet.pilot`)
*   **Admin Panel Access:** Verify you can access the "Admin Panel" from the sidebar.
    *   User Management (Simulated): Buttons will show "coming soon".
    *   System Settings (Simulated): Buttons will show "coming soon".
    *   Analytics & Reports (Simulated): Buttons will show "coming soon".
*   **Access to Other Portals:** Verify you can navigate to and view data in the Fleet Dashboard and Driver Portal as an admin.

### Role: Operator / Fleet Manager (`operator@trucknet.pilot`)
*   **Fleet Dashboard (`/fleet-dashboard`):**
    *   **Overall Stats:** Check if the summary cards (Total Trucks, On Road, Maintenance, etc.) seem plausible (data is from Firestore).
    *   **Live Truck Status Table:**
        *   Are vehicles listed? (Data comes from `vehicles` collection in Firestore).
        *   Does status make sense?
    *   **Live Truck Tracking Map:**
        *   Does the map load?
        *   Does it show a truck location? (Location comes from `vehicles` collection in Firestore. For pilot, manually update `currentLat`, `currentLng` in Firestore for a vehicle to see map changes).
    *   **Manage Drivers (`/fleet-dashboard/drivers`):**
        *   Can you see the list of drivers?
        *   **Add New Driver:** Test adding a new driver. Does the driver appear in the list? Is data saved? (Check Firestore `drivers` collection).
    *   **Manage Vehicles (`/fleet-dashboard/vehicles`):**
        *   Can you see the list of vehicles?
        *   **Add New Vehicle:** Test adding a new vehicle. Does it appear? (Check Firestore `vehicles` collection).
    *   **Financial Reports, Find New Drivers, Compliance Docs:** These sub-pages are mostly informational for the pilot. Check if they load. "Upload New Document" in Compliance should be functional (saves to localStorage for now, future Firestore).
    *   **AI Assistant Link:** Does it navigate to the AI Assistant page?
    *   **Alerts Section:** If alerts are manually added to the `alerts` collection in Firestore, do they appear on the dashboard?

### Role: Driver (`driver1@trucknet.pilot` or new signup)
*   **Driver Portal (`/driver-portal`):**
    *   **Profile Information:** Does it display basic info (name, assigned truck)? (Data comes from `drivers` and `vehicles` collections).
    *   **My Trips (`/driver-portal/my-trips`):**
        *   Are trips listed for your driver ID? (Manually add some sample trips to Firestore in the `trips` collection, ensuring `driverId` matches the UID of your test driver user).
    *   **Earnings Tracker (`/driver-portal/earnings`):** This page is currently static/sample data.
    *   **Safety Score:** Static/sample data.
    *   **My Current Location Map:**
        *   Does the map load?
        *   Does it attempt to show your assigned truck's location? (Relies on `assignedTruckId` in your driver profile in Firestore and location data in the `vehicles` collection for that truck).

### AI Assistant (Accessible by Admin/Operator) (`/` or `/index`)
*   **AI Route Optimizer:**
    *   Enter origin, destination, truckload weight.
    *   Does the AI provide a route suggestion?
    *   Does the suggestion include waypoints, estimated time/fuel, and justification?
    *   Does it mention using traffic/weather data (even if mocked by the tool)?
*   **Generate Trip Summary:**
    *   Fill in trip details.
    *   Does the AI generate a coherent summary with title, highlights, and efficiency notes?

## 3. Known Issues & Limitations (Pilot Phase)

*   **Real-time GPS Tracking:** Truck locations on maps are based on data in Firestore. For this pilot, these locations need to be updated manually in Firestore or via a separate script to simulate live movement. The app itself doesn't (yet) have an endpoint for trucks to send live GPS pings.
*   **ETA Calculation:** ETA in the live truck status is a placeholder or basic calculation.
*   **Notification System:** Full push notifications (route changes, fatigue alerts) are not implemented. Alerts are displayed on the Fleet Dashboard based on Firestore polling.
*   **AI Module:** The AI uses Genkit to call an LLM. The "live traffic/weather tool" is currently a mock. Route optimization quality depends on the LLM and the mocked tool data.
*   **Data Editing/Deletion:** Most "Edit" and "Delete" functionalities for drivers, vehicles, etc., are not yet implemented in the UI. Management might need to be done directly in Firestore for the pilot.
*   **Financial Data:** Financial reports are based on static/sample data.
*   **Full Role Granularity:** The role system is basic. Fine-grained permissions within roles are not yet implemented.
*   **Customer Portal:** While present, customer-specific functionalities and login are not the primary focus of this internal/B2B pilot.

## 4. Reporting Bugs & Feedback

Please provide feedback on:
*   **Bugs:** Anything that doesn't work as expected, error messages, crashes.
*   **Usability:** Is the app easy to understand and use? Is any part confusing?
*   **Performance:** Does the app feel slow or unresponsive at any point?
*   **Feature Suggestions:** Any ideas for new features or improvements to existing ones.

**How to Report:**
*   **Preferred:** [Link to your feedback form - e.g., Google Form, Trello Board, GitHub Issues]
*   **Alternative:** Email to `feedback@yourtrucknetdomain.com`

When reporting a bug, please include:
1.  Your **Role** (Admin, Operator, Driver).
2.  **Steps to Reproduce** the bug.
3.  **Expected Behavior.**
4.  **Actual Behavior.**
5.  **Screenshots** or **Screen Recordings** if possible.
6.  Browser/Device information.

---

Thank you for participating in the AI TruckNet Pilot Program! Your contribution is invaluable.
