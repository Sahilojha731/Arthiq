
# Arthiq – AI-Powered Credit Score Improvement Platform

Arthiq is a full-stack fintech web application designed to help users understand, monitor, and improve their credit health through personalized recommendations, financial analysis, and Generative AI.

## 🚀 Project Overview

Many individuals struggle to understand the factors affecting their credit scores. Arthiq addresses this problem by providing a personalized credit improvement roadmap, payment reminders, credit utilization simulations, and AI-powered credit report analysis.

## ✨ Key Features

- **Secure Authentication:** User registration, login, and protected routes using JWT and password hashing.
- **Credit Health Assessment:** Analyzes credit scores, loan details, income, outstanding balances, and payment history.
- **Personalized Credit Roadmap:** Generates actionable recommendations based on the user's financial profile.
- **Credit Utilization Simulator:** Helps users understand how repayments could affect their credit utilization.
- **Payment Reminders:** Tracks upcoming and overdue payments through in-app notifications.
- **AI Credit Assistant:** Uses Google Gemini AI to provide personalized credit-related guidance.
- **AI Credit Report Analyzer:** Analyzes uploaded PDF credit reports to identify potential discrepancies.
- **Dispute Letter Generator:** Generates formal dispute letter drafts for users to review and submit independently.

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| React.js | Frontend development |
| Vite | Frontend build tool |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Database |
| JWT | Authentication |
| bcrypt | Password hashing |
| Google Gemini API | AI-powered assistance |
| Multer | PDF file uploads |
| Vercel | Frontend deployment |
| Render | Backend deployment |

## 🏗️ System Architecture

```text
                 User
                   |
                   v
           React.js Frontend
                (Vercel)
                   |
                   v
          Node.js + Express.js
                (Render)
                   |
             +-----+-----+
             |           |
             v           v
         MongoDB       Gemini AI
          Atlas          API
```

## 📁 Project Structure

```text
Arthiq/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   └── creditlift/
│       ├── public/
│       ├── src/
│       ├── package.json
│       └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Arthiq
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory and configure the following variables:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend server:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend/creditlift
npm install
npm run dev
```

Open the local URL displayed in your terminal to access the application.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/credit/assessment` | Submit credit assessment |
| GET | `/api/credit/profile` | Retrieve credit profile |
| PUT | `/api/credit/profile` | Update credit profile |
| GET | `/api/credit/analysis` | Analyze credit health |
| GET | `/api/roadmap` | Retrieve improvement roadmap |
| POST | `/api/roadmap/generate` | Generate recommendations |
| GET | `/api/roadmap/progress` | Track roadmap progress |

## ☁️ Deployment

Arthiq uses cloud-based deployment services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

Production environment variables are configured through the respective hosting dashboards.

## 🔐 Security Measures

- JWT-based authentication.
- Secure password hashing using bcrypt.
- Protected API routes.
- Environment-based secret management.
- Sensitive information masking during credit report analysis.
- User-specific financial data access.

## 🔮 Future Enhancements

- Integration with official credit bureau APIs.
- Automated email and SMS payment reminders.
- Advanced credit risk prediction.
- Multilingual AI assistant.
- Real-time financial data integration.

## 🌟 Project Highlights

- Full-stack MERN development.
- Generative AI integration.
- Personalized financial recommendations.
- AI-powered PDF credit report analysis.
- Automated dispute letter drafting.
- Cloud-based deployment.


Developed as a Full Stack Developer placement project for **Sure Financials (Vittancial Technovations Pvt. Ltd.)**.
