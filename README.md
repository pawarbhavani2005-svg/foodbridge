# FoodBridge – Local Food Waste Redistribution Platform

FoodBridge is a MERN stack web application designed to reduce food wastage by connecting food donors, such as restaurants and event organizers, with NGOs that can collect and distribute surplus food to people in need.

The platform provides a simple way for donors to share surplus food and allows NGOs to discover and claim available donations before they expire.

## Live Demo

- **Frontend:** https://foodbridge-two-mocha.vercel.app/
- **Backend:** https://foodbridge-api-xfa1.onrender.com
- **GitHub Repository:** https://github.com/pawarbhavani2005-svg/foodbridge

## Features

### 1. User Authentication
- User registration and login.
- Separate roles for Donors and NGOs.
- Secure password hashing using bcrypt.
- JWT-based authentication.

### 2. Donor Features
- Create food donation posts.
- Enter food name, description, quantity, city and expiry time.
- View posted donations.
- Track donation status.

### 3. NGO Features
- Browse available food donations.
- Search for donations by city.
- Claim available food donations.
- Update claimed donations as collected.

### 4. Donation Management
- Track donation status:
  - Available
  - Claimed
  - Collected
  - Expired
- Validate donation expiry times.
- Prevent multiple NGOs from claiming the same donation through an atomic database update.
## Application Screenshots

<img width="1885" height="862" alt="image" src="https://github.com/user-attachments/assets/6b34e17c-8fe7-4c75-a3c3-543b43359e3c" />

### Login and Registration
<img width="655" height="886" alt="image" src="https://github.com/user-attachments/assets/6893a878-d552-4054-ab19-f461e73d0e72" />

### Donor Dashboard
<img width="948" height="435" alt="image" src="https://github.com/user-attachments/assets/8f7cd81b-3216-4038-aa1b-18a5ac96211c" />
<img width="407" height="312" alt="image" src="https://github.com/user-attachments/assets/e750b091-048d-41b5-9429-bebc3028ced7" />
<img width="410" height="302" alt="image" src="https://github.com/user-attachments/assets/9345db9b-37ce-4985-9ae0-f3d2bc748ce3" />

### NGO Dashboard
<img width="959" height="429" alt="image" src="https://github.com/user-attachments/assets/0680eb38-0ed0-4670-9a6e-db92ddee097b" />
<img width="728" height="230" alt="image" src="https://github.com/user-attachments/assets/098bd21a-9e4a-4715-ac15-b1df744ecaf5" />
<img width="714" height="195" alt="image" src="https://github.com/user-attachments/assets/6affe1b0-b04b-4ed6-a0fd-2dda9ce75a96" />




## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, React Router, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Testing | Node.js Test Runner, Supertest |
| Deployment | Vercel, Render |
| Development Assistance | Code0 |

## Project Structure

```text
foodbridge/
│
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── src/                     # Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── ...
│
├── test/                    # Backend tests
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB Atlas account or local MongoDB
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/pawarbhavani2005-svg/foodbridge.git
cd foodbridge
```

### Step 2: Install Backend Dependencies

Run this command in the project root directory:

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory.

Add the following configuration:

```env
PORT=5000
MONGODB_URI=mongodb_connection_string
JWT_SECRET=secret_key
CLIENT_URL=http://localhost:5173
```

### Step 4: Start the Backend

```bash
npm start
```

### Step 5: Start the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get logged-in user details |
| POST | `/api/donations` | Create a food donation |
| GET | `/api/donations` | Get available donations |
| GET | `/api/donations/mine` | Get user's donations |
| POST | `/api/donations/:id/claim` | Claim a donation |
| PATCH | `/api/donations/:id/status` | Update donation status |
| GET | `/api/health` | Check backend health |

## How FoodBridge Works

1. A donor registers or logs into the application.
2. The donor creates a food donation post by entering food details, quantity, city and expiry time.
3. An NGO registers or logs into the application.
4. The NGO browses available donations and searches by city.
5. The NGO selects and claims a suitable donation.
6. The donation status changes from Available to Claimed.
7. After collecting the food, the donation status can be updated to Collected.
8. Expired donations are no longer eligible for claiming.

## Important Implementation Detail

FoodBridge uses an atomic database update when an NGO claims a donation.

The application checks whether the donation is still available and whether its expiry time is in the future before changing its status to Claimed.

This prevents multiple NGOs from successfully claiming the same donation at the same time.

## Testing

Run the backend tests from the project root:

```bash
npm test
```

Run the frontend tests:

```bash
npm run test --workspace client
```

Build the frontend:

```bash
npm run build --prefix client
```

These commands are based on the project's configured npm scripts.

## Deployment

FoodBridge uses Vercel for frontend hosting and Render for backend hosting.

### Frontend Deployment – Vercel

The React frontend is deployed using Vercel.

Environment variable:

```env
VITE_API_URL=https://foodbridge-api-xfa1.onrender.com
```

Set this variable to the actual deployed Render backend URL, using the URL format expected by the frontend API configuration.

### Backend Deployment – Render

The Express backend is deployed using Render.

Configure the following environment variables in the Render dashboard:

```env
MONGODB_URI
JWT_SECRET
CLIENT_URL
```

Use your actual deployed frontend origin for `CLIENT_URL`.

## Code0 Development Experience

Code0 was used as a development assistant throughout the development of FoodBridge.

The main development activities included:

### 1. Project Planning and Architecture
- Used Code0 to review the project requirements.
- Planned the MERN stack architecture and folder structure.
- Identified the main workflows for donors and NGOs.

### 2. Backend Development
- Used Code0 assistance to develop Express APIs.
- Worked on MongoDB models and donation management.
- Implemented authentication and role-based access.

### 3. Frontend Development
- Used Code0 assistance to develop React pages and components.
- Connected frontend pages with backend APIs.
- Worked on donor and NGO dashboard functionality.

### 4. Database and Deployment Configuration
- Used Code0 assistance to configure MongoDB connectivity.
- Worked on environment variables and deployment settings.
- Configured frontend and backend deployment requirements.

### 5. Testing and Debugging
- Used Code0 to review errors and troubleshoot implementation issues.
- Ran automated tests and frontend build checks.
- Reviewed deployment configuration and resolved development issues.
  
### 6. Deployment and Frontend-Backend Connectivity
- Used Code0 assistance to configure frontend deployment on Vercel and backend deployment on Render.
- Worked on connecting the React frontend with the Express backend using the `VITE_API_URL` environment variable.
- Configured deployment environment variables, including `CLIENT_URL`, for frontend-backend communication.
- Troubleshot deployment and API connectivity issues to make the application accessible through the hosted frontend.
  
The development assistance helped speed up implementation, debugging and deployment preparation. The final code and functionality were reviewed to understand the implementation rather than relying only on generated output.

## Limitations

- NGO identity verification is not currently implemented.
- Food quality and safety checks require manual verification.
- Real-time notifications are not included.
- Map-based location tracking and route optimization are not included.

## Future Enhancements

- NGO account verification.
- Food quality and safety verification.
- Real-time notifications for donation updates.
- Location-based donation discovery.
- Improved reporting and analytics.

## Project Objective

FoodBridge aims to reduce food wastage by creating a connection between food donors and NGOs.

By making surplus food easier to discover and claim, the platform encourages responsible food redistribution and helps make food available to people who need it.
