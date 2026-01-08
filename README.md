AI Prompt Flow – Node Based UI (React + Node.js)

This project is a node-based AI prompt flow application where a user can connect an Input Prompt node to an AI Response node, send a prompt to an AI model, and view the generated response visually.

The UI works like a flow diagram, where data moves from one node to another.

📌 What this Assignment Does

User writes a prompt in Input Prompt Node

User must connect Input Node → Output Node

After connection, clicking Run AI sends prompt to backend

Backend uses Google Gemini API

AI response is shown inside AI Response Node

Response can be saved to MongoDB

⚠️ Important Rule:
If nodes are not connected, the AI will not run.

🖼️ UI Preview & Explanation
1️⃣ Initial UI (Nodes not connected)

Input Prompt node visible

AI Response node visible

Warning message: “Connect to output node”

📷 Image file:
![AI Response](frontend/src/assets/ui-not-connected.png)



2️⃣ Nodes Connected (Flow Established)

Input node connected to output node

Flow line shows data direction

Run AI button becomes meaningful

📷 Image file:


![AI Response](frontend/src/assets/ui-connected.png)



3️⃣ Prompt Sent & AI Response Received

User types prompt (example: what is ai)

Clicks Run AI

AI response appears in output node

Save button enabled

📷 Image file:

![AI Response](frontend/src/assets/ui-ai-response.png)


🛠️ Technologies Used
Frontend

React (Vite)

@xyflow/react (React Flow)

Axios

CSS

Backend

Node.js

Express.js

Google Gemini API

MongoDB + Mongoose

dotenv

CORS

📁 Project Folder Structure
project-assignment/
│
├── backend/
│   ├── index.js
│   ├── database.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── assets/
│   │       ├── ui-not-connected.png
│   │       ├── ui-connected.png
│   │       └── ui-ai-response.png
│   ├── package.json
│   └── vite.config.js
│
└── README.md

⚙️ How to Run the Project
1️⃣ Backend Setup
cd backend
npm install


Create .env file:

PORT=5000
MONGO_URI=your_mongodb_url
GOOGLE_API_KEY=your_google_gemini_api_key


Run backend:

npm run dev


Backend will run on:

http://localhost:5000

2️⃣ Frontend Setup
cd frontend
npm install
npm run dev


Frontend will run on:

http://localhost:3000

🔄 Application Flow (Important)

Open UI in browser

Connect Input Node → Output Node

Type prompt in Input Node

Click Run AI

Response appears in Output Node

Click Save to store in database

❌ If nodes are not connected, AI will not run.

💾 Data Storage

Prompts and AI responses are saved in MongoDB

Collection is managed using Mongoose schema

🎯 Purpose of This Assignment

This assignment demonstrates:

Visual data flow using nodes

Frontend ↔ Backend communication

AI API integration

Real-world UI logic (connection-based execution)

Clean separation of frontend and backend

👨‍💻 Author

Abhishek Yadav
Frontend & Full-Stack Developer
Tech Stack: React, Node.js, MongoDB, AI APIs
