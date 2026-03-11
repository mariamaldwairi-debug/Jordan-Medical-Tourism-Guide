# Jordan Medical Tourism Guide

An intelligent web-based guide for **medical and natural therapy tourism in Jordan**, featuring:
- A smart recommendation system for hospitals and doctors.
- Information on natural therapeutic sites like the Dead Sea, Ma'in, Afra, and Al-Himma.
- Multilingual support (Arabic & English).
- Interactive guide with hospitals, contact info, and tourist services.
- AI-based specialty classification with a safe keyword fallback (no crashes if AI quota is exceeded).
---
## Run Locally

### Prerequisites
Make sure you have:
- **Node.js (v18+)**
- A Firebase project with **Firestore enabled**

---

## Project Architecture
This project consists of **two parts**:

1. **Frontend (Vite + React + TypeScript)**  
   - Runs on: `http://localhost:5173`

2. **AI Server (Node.js + Express)**  
   - Runs on: `http://127.0.0.1:8000`
   - Endpoint used by frontend: `POST /api/classify`

> The system first tries AI-based classification.  
> If the AI server is unavailable or the quota is exceeded, the system automatically falls back to keyword-based classification without breaking the application.

---

## Installation & Setup

### 1) Install dependencies
```bash
npm install

### 2) Environment Variables (AI Server)
Create a .env file for the AI server and add:
OPENAI_API_KEY=your_openai_key_here
If the API key is missing or the quota is exceeded, the application will continue working using keyword-based classification.

### 3) Run the AI Server
Open a new terminal window and run:
node index.js

Expected output:
Server is running on http://127.0.0.1:8000

### 4) Run the Frontend
In another terminal window, run:
npm run dev

### 5) Open the Application
Open your browser and go to:
http://localhost:5173

### Technologies Used:
React + TypeScript
Vite
Firebase (Firestore & Storage)
Tailwind CSS
Node.js + Express
Leaflet (Interactive Maps)

### Authors:
Raghda Karajah 
Mariam Al-Dweiri 

##### two terminal 
###1) node index.js
###2) npm run dev
