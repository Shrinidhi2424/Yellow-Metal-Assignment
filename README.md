# Yellow Metal — Gold Loan Application & Collateral Evaluation Portal

A production-grade, full-stack Gold Loan intake and preliminary offer evaluation portal built for **Yellow Metal** (RBI-Licensed NBFC). 

The portal enables borrowers and partner agents to capture customer collateral parameters, dynamically calculate 24K equivalent pure gold content, evaluate maximum permissible loan eligibility across structured repayment schemes, and persist submitted applications under strict statutory compliance and deduplication constraints.

---

## 📑 Table of Contents
- [Architectural Overview](#-architectural-overview)
- [Key Financial & Regulatory Logic](#-key-financial--regulatory-logic)
- [Technology Stack](#-technology-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Prerequisites & Quick Start](#-prerequisites--quick-start)
- [Environment Configuration](#-environment-configuration)
- [API Reference](#-api-reference)
- [Automated Test Suites](#-automated-test-suites)
- [Design Decisions & Trade-Offs](#-design-decisions--trade-offs)
- [AI Assistance & Audit Transparency](#-ai-assistance--audit-transparency)

---

## 🏛 Architectural Overview

The application is architected with complete decoupling between the presentation layer and the authoritative evaluation engine:

1. **Borrower Intake Flow (3-Step Wizard)**:
   - **Step 1 — Customer & Collateral Details**: Captures Borrower Name, Mobile Number, Gross Weight, Net Weight, and Karat Purity (18K, 22K, 24K) with real-time inline validation (`netWeight <= grossWeight`).
   - **Step 2 — Dynamic Loan Calculator & Scheme Selector**: Live reactive calculation of pure gold weight, collateral valuation, and comparison across available NBFC loan schemes.
   - **Step 3 — Application Review & Submission**: Snapshot summary review, client payload sanitization, and server submission returning a unique Application ID (`YM-YYYYMMDD-XXXXX`).

2. **Partner/Admin Dashboard**:
   - High-level portfolio metrics (Total Applications, Total Evaluated Loan Book Value, Total Pure Gold Volume).
   - Real-time searchable and refreshable table listing all submitted leads with server-masked mobile numbers (`9876XXXX10`).

3. **Authoritative Backend Engine**:
   - **Server-Authoritative Evaluation**: The backend calculates all pure gold content and loan eligibility figures from raw inputs. Client-submitted numbers are discarded to prevent client-side financial manipulation.
   - **Regulatory Ceiling Compliance**: Enforces the RBI statutory maximum **75% Loan-to-Value (LTV)** ceiling across all loan schemes via `Math.min(schemeCap, 0.75)` and `Math.floor`.
   - **7-Day Rolling Window Deduplication**: Rejects submissions from identical mobile numbers within 168 hours with `HTTP 409 Conflict` referencing the prior Application ID.

---

## 📐 Key Financial & Regulatory Logic

All computations adhere to standard gold valuation and NBFC regulatory guidelines:

### 1. Pure Gold Weight (24-Karat Equivalent)
$$\text{Pure Gold Weight (g)} = \text{Net Weight (g)} \times \left(\frac{\text{Purity (Karat)}}{24}\right)$$

*Example (Assignment Specification)*:
$$\text{Net Weight} = 45\text{g}, \quad \text{Purity} = 22\text{K} \implies 45 \times \left(\frac{22}{24}\right) = 41.2500\text{g pure gold}$$

### 2. Collateral Market Valuation
$$\text{Collateral Market Value (₹)} = \text{Pure Gold Weight (g)} \times \text{Prevailing 24K Gold Price per Gram (₹)}$$

*Example (@ ₹6,500/g baseline)*:
$$41.25\text{g} \times ₹6,500 = ₹2,68,125.00$$

### 3. Regulatory LTV Enforcement & Max Eligible Loan
$$\text{Effective LTV} = \min(\text{Scheme LTV Cap}, 0.75)$$
$$\text{Max Eligible Loan (₹)} = \lfloor\text{Collateral Market Value} \times \text{Effective LTV}\rfloor$$

*Example Schemes*:
- **Bullet Repayment Plan** (70% LTV Cap): $\lfloor ₹2,68,125 \times 0.70 \rfloor = ₹1,87,687$
- **Monthly EMI Plan** (75% LTV Cap): $\lfloor ₹2,68,125 \times 0.75 \rfloor = ₹2,01,093$
- **Theoretical 80% LTV Scheme**: Automatically capped to $75\% \implies ₹2,01,093$ (statutory limit).

---

## 🛠 Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Backend Runtime** | Node.js (v20+) & Express 5 | Lightweight, high-throughput asynchronous REST API |
| **Database & ODM** | MongoDB & Mongoose 9 | Document store with compound indexing for deduplication |
| **Frontend Framework** | React 19 & Vite 8 | Fast HMR, reactive component state, optimized build bundle |
| **Routing** | React Router DOM (v7) | Client-side routing between Intake Flow (`/`) and Dashboard (`/dashboard`) |
| **Styling** | Vanilla CSS Design System | Custom dark-mode first design tokens, gold gradient accents, zero bloated UI libraries |
| **HTTP Client** | Axios | Configured with centralized response interceptors for normalized error handling |
| **Testing** | Node Test Runner & Assert | 4 automated test suites covering calculations, deduplication, validations, and API integration |

---

## 📁 Project Directory Structure

```
Yellow Metal Assignment/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                     # MongoDB connection handling
│   │   │   └── loanSchemes.js            # Loan schemes catalog & gold price configuration
│   │   ├── controllers/
│   │   │   ├── leads.controller.js       # Submit lead & retrieve leads controllers
│   │   │   └── loanSchemes.controller.js # Loan schemes endpoint controller
│   │   ├── middleware/
│   │   │   ├── errorHandler.js           # Centralized Express error handler
│   │   │   └── validateLeadSubmission.js # Request payload validation middleware
│   │   ├── models/
│   │   │   └── Lead.js                   # Mongoose Lead schema with compound indexes
│   │   ├── routes/
│   │   │   ├── leads.routes.js           # /api/v1/leads routes
│   │   │   └── loanSchemes.routes.js     # /api/v1/loan-schemes routes
│   │   ├── services/
│   │   │   ├── calculationService.js     # Authoritative server-side math calculations
│   │   │   ├── deduplicationService.js   # 7-day rolling window deduplication logic
│   │   │   └── leadService.js            # Mongoose query persistence layer
│   │   ├── utils/
│   │   │   ├── applicationId.js          # Unique readable Application ID generator
│   │   │   ├── mobileMasker.js           # 10-digit mobile privacy masking utility
│   │   │   └── validators.js             # Pure input validation functions
│   │   └── app.js                        # Express application configuration
│   ├── tests/
│   │   ├── calculations.test.js          # Financial math & LTV ceiling unit tests
│   │   ├── deduplication.test.js         # Deduplication time-shift & boundary tests
│   │   ├── validationMiddleware.test.js  # Validation matrix & injection resistance tests
│   │   ├── integration.test.js           # Full end-to-end HTTP API integration test
│   │   └── runAllTests.js                # Master test suite runner
│   ├── server.js                         # Server entry point
│   ├── .env.example                      # Environment template
│   └── package.json                      # Backend dependencies & test scripts
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── apiClient.js              # Axios instance & API endpoint connectors
│   │   ├── components/
│   │   │   ├── ConfirmationView.jsx      # Post-submission success & Application ID view
│   │   │   ├── ErrorBoundary.jsx         # Global React Error Boundary
│   │   │   ├── Footer.jsx                # Regulatory compliance footer
│   │   │   ├── Header.jsx                # Navigation bar & live gold rate ticker
│   │   │   ├── SchemePlanCard.jsx        # Selectable loan scheme card
│   │   │   ├── Step1_CustomerForm.jsx    # Step 1 input form with inline validations
│   │   │   ├── Step2_LoanCalculator.jsx  # Step 2 dynamic calculator & scheme selector
│   │   │   ├── Step3_Submission.jsx      # Step 3 review & API submission handler
│   │   │   └── StepIndicator.jsx         # 3-step horizontal progress tracker
│   │   ├── hooks/
│   │   │   └── useLoanCalculator.js      # Memoized dynamic loan calculation hook
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx         # Partner/Admin summary leads dashboard
│   │   │   └── IntakePage.jsx            # 3-step intake wizard orchestrator
│   │   ├── styles/
│   │   │   ├── components.css            # Component-specific styles & animations
│   │   │   ├── index.css                 # Foundational CSS tokens, font resets, layout
│   │   │   └── pages.css                 # Dashboard page & table styling
│   │   ├── utils/
│   │   │   └── calculations.js           # Frontend math & currency formatting utils
│   │   ├── App.jsx                       # Root routing component
│   │   └── main.jsx                      # Application entry point
│   ├── index.html                        # HTML entry point with Google Fonts
│   ├── vite.config.js                    # Vite build configuration
│   └── package.json                      # Frontend dependencies
│
├── AI_LOG.md                             # AI usage log, prompts, and flawed code audit
└── README.md                             # Project documentation
```

---

## 🚀 Prerequisites & Quick Start

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher
- **MongoDB**: Community Server running locally on `localhost:27017` (or MongoDB Atlas connection string)

### 1. Clone & Setup Backend
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start development server with live reload
npm run dev
# Or start production server
npm start
```
*The backend API will start on `http://localhost:5000`.*

### 2. Setup Frontend
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
*The frontend portal will be available at `http://localhost:5173`.*

---

## ⚙️ Environment Configuration

### Backend (`backend/.env`)
| Variable | Default Value | Description |
|---|---|---|
| `PORT` | `5000` | Port for Express HTTP server |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/yellow_metal_gold_loan` | MongoDB connection URI |
| `GOLD_PRICE_PER_GRAM_INR` | `6500` | Active snapshot 24K pure gold price (₹/gram) |
| `NODE_ENV` | `development` | Environment mode (`development`, `test`, `production`) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS frontend origin |

### Frontend (`frontend/.env`)
| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000` | Backend API base URL |

---

## 📡 API Reference

### 1. Health Check
- **Endpoint**: `GET /api/v1/health`
- **Response** (`200 OK`):
  ```json
  {
    "status": "ok",
    "timestamp": "2026-08-29T16:00:00.000Z",
    "service": "Yellow Metal Gold Loan API"
  }
  ```

---

### 2. Get Loan Schemes
- **Endpoint**: `GET /api/v1/loan-schemes`
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "data": [
      {
        "planId": "PLAN_BULLET_01",
        "planName": "Bullet Repayment Plan",
        "baseInterestRate": 10.5,
        "maxLtvCap": 0.70,
        "tenureMonths": 12,
        "description": "Repay full principal and accumulated interest in a single bullet payment at maturity."
      },
      {
        "planId": "PLAN_EMI_01",
        "planName": "Monthly EMI Plan",
        "baseInterestRate": 12.0,
        "maxLtvCap": 0.75,
        "tenureMonths": 24,
        "description": "Repay principal and interest via structured, predictable monthly installments."
      }
    ],
    "meta": {
      "regulatoryLtvCeiling": 0.75,
      "goldPricePerGramINR": 6500
    }
  }
  ```

---

### 3. Submit Gold Loan Application
- **Endpoint**: `POST /api/v1/leads/submit`
- **Request Body**:
  ```json
  {
    "customerName": "Rahul Sharma",
    "mobileNumber": "9876543210",
    "grossWeightGrams": 50,
    "netWeightGrams": 45,
    "purityKarat": 22,
    "selectedPlanId": "PLAN_BULLET_01"
  }
  ```
- **Success Response** (`201 Created`):
  ```json
  {
    "success": true,
    "message": "Gold loan application submitted successfully",
    "data": {
      "applicationId": "YM-20260829-A7F3K",
      "customerName": "Rahul Sharma",
      "pureGoldWeightGrams": 41.25,
      "maxEligibleLoanINR": 187687,
      "selectedPlanId": "PLAN_BULLET_01",
      "selectedPlanName": "Bullet Repayment Plan",
      "status": "SUBMITTED",
      "submittedAt": "2026-08-29T16:00:00.000Z"
    }
  }
  ```
- **Duplicate Lead Response** (`409 Conflict`):
  ```json
  {
    "success": false,
    "error": {
      "code": "DUPLICATE_LEAD",
      "message": "A loan application with mobile number 9876543210 was already submitted on 2026-08-29 (Application ID: YM-20260829-A7F3K). Only one application is permitted per 7 days.",
      "existingApplicationId": "YM-20260829-A7F3K"
    }
  }
  ```
- **Validation Error Response** (`400 Bad Request`):
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "netWeightGrams must be less than or equal to grossWeightGrams",
      "field": "netWeightGrams",
      "details": [ ... ]
    }
  }
  ```

---

### 4. Retrieve All Leads (Dashboard)
- **Endpoint**: `GET /api/v1/leads`
- **Response** (`200 OK`):
  ```json
  {
    "success": true,
    "count": 1,
    "data": [
      {
        "applicationId": "YM-20260829-A7F3K",
        "customerName": "Rahul Sharma",
        "maskedMobile": "9876XXXX10",
        "grossWeightGrams": 50,
        "netWeightGrams": 45,
        "purityKarat": 22,
        "pureGoldWeightGrams": 41.25,
        "maxEligibleLoanINR": 187687,
        "selectedPlanId": "PLAN_BULLET_01",
        "selectedPlanName": "Bullet Repayment Plan",
        "status": "SUBMITTED",
        "submittedAt": "2026-08-29T16:00:00.000Z"
      }
    ]
  }
  ```

---

## 🧪 Automated Test Suites

The backend includes a test suite with 60+ test assertions covering mathematical formulas, LTV capping, deduplication boundaries, validation edge cases, and end-to-end HTTP contracts.

### Running Backend Tests
```bash
cd backend
npm test
```

### Test Suite Breakdown:
1. **Suite 1: Financial Math & LTV Cap Unit Tests** (`backend/tests/calculations.test.js`)
   - Verifies pure gold formula on 18K, 22K, 24K.
   - Proves calculation uses `netWeightGrams` and not `grossWeightGrams`.
   - Tests statutory 75% LTV ceiling clamping on 80%, 95%, 100% schemes.
   - Tests integer flooring (`Math.floor`) preventing upward rounding LTV breaches.
2. **Suite 2: Deduplication Time-Shift & 7-Day Window Tests** (`backend/tests/deduplication.test.js`)
   - Tests 2-day-old submission rejection (HTTP 409).
   - Tests 6.95-day-old submission rejection (boundary).
   - Tests 8-day-old submission acceptance (rolling window expiration).
   - Tests new unseen mobile acceptance.
3. **Suite 3: Validation Matrix & Injection Resistance Tests** (`backend/tests/validationMiddleware.test.js`)
   - Tests empty payloads, whitespace strings, short/long/alphabetic mobiles.
   - Tests `net > gross` rejection.
   - Tests invalid purities (14K, 20K, 23K).
   - Tests injection attack payloads (confirming client-injected amounts are ignored).
4. **Suite 4: End-to-End API Integration Suite** (`backend/tests/integration.test.js`)
   - Full live server integration testing all endpoints against real MongoDB.

### Running Frontend Production Build Check
```bash
cd frontend
npm run build
```

---

## 💡 Design Decisions & Trade-Offs

1. **Server-Authoritative Evaluation**:
   - *Decision*: The backend independently calculates all financial metrics upon submission.
   - *Rationale*: Client-side JavaScript calculations can be tampered with in transit. The server only accepts raw inputs and evaluates the loan offer authoritatively.

2. **Strict 75% LTV Regulatory Ceiling**:
   - *Decision*: Implemented `Math.min(schemeCap, 0.75)` and `Math.floor(marketValue * ltv)` across both backend and frontend utilities.
   - *Rationale*: RBI regulations mandate that gold loan NBFCs cannot exceed 75% LTV. Flooring ensures fractional rupees never round upward to breach 75.0001% LTV.

3. **Data Privacy via Server-Side Mobile Masking**:
   - *Decision*: Mobile numbers are transformed into `9876XXXX10` format on the server before `GET /api/v1/leads` sends response data.
   - *Rationale*: Protects borrower PII in partner-facing summary dashboards.

4. **Rolling 168-Hour Deduplication Window**:
   - *Decision*: Implemented timestamp cutoff comparison (`Date.now() - 7 * 24 * 60 * 60 * 1000`) instead of calendar-day boundaries.
   - *Rationale*: Ensures an exact 7-day restriction regardless of timezone or day-of-week boundaries.

---

## 🤖 AI Assistance & Audit Transparency

Per evaluation guidelines, complete documentation of AI agent collaboration, prompts, and code audit logs is maintained in [`AI_LOG.md`](./AI_LOG.md).
