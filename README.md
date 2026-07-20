# 🎓 LectureLens AI

## AI-Powered Lecture Analysis Platform

LectureLens AI is an intelligent web application that transforms lecture recordings into comprehensive study materials using Google's Gemini AI. Students can upload lecture audio or video files and instantly receive a complete transcript, AI-generated summaries, key concepts, flashcards, quizzes, study questions, and important takeaways.

The goal of LectureLens AI is to simplify studying by reducing manual note-taking and helping students quickly review and understand lengthy lectures.

---

## 🌐 Live Demo

**Application:**  
https://lecturelens-ai.onrender.com/

## 📂 GitHub Repository

**Source Code:**  
https://github.com/MahnoorNaseer/LectureLens-AI

---

# ✨ Features

- 🎙️ Upload lecture audio and video files
- 📝 Generate verbatim lecture transcripts
- 📚 AI-powered lecture summaries
- 🧠 Automatic flashcard generation
- ❓ AI-generated study questions with answers
- ✅ Multiple-choice quizzes
- 📌 Extract key lecture takeaways
- 📂 Support for MP3, MP4, WAV, M4A, and WebM files
- ⚡ Powered by Google Gemini AI
- 🌍 Responsive React-based interface

---

# 🚀 Future Enhancements

Planned improvements include:

- User authentication
- Lecture history and saved study materials
- Cloud storage integration
- PDF export for notes and summaries
- Multi-language transcription
- Lecture bookmarking
- AI chat assistant for uploaded lectures
- Mobile application
- Enhanced analytics dashboard

---

# 🏗️ System Architecture

```
                 User
                   │
                   │
          React + TypeScript
             (Frontend UI)
                   │
                   │
          Express.js REST API
             (Node.js Server)
                   │
                   │
          Google Gemini AI API
                   │
                   │
      AI Transcript & Study Guide
             Generation Engine
```

---

# 🛠️ Technology Stack

## Frontend

- React 19
- TypeScript
- Vite
- HTML5
- CSS3

## Backend

- Node.js
- Express.js
- TypeScript

## Artificial Intelligence

- Google Gemini 2.5 Flash
- Google Gemini Files API
- AI-powered transcript generation
- AI-generated summaries
- Flashcards
- Quiz generation
- Study question generation

## Development Tools

- Visual Studio Code
- Git
- GitHub
- npm
- Render

---

# 📂 Project Structure

```
lecturelens/

├── src/
│   ├── components/
│   ├── data.ts
│   ├── types.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── uploads/
│   Temporary uploaded lecture files
│
├── server.ts
│   Express backend server
│
├── package.json
├── vite.config.ts
├── tsconfig.json
├── README.md
└── .env.example
```

---

# ⚙️ Local Installation Guide

## Prerequisites

Install the following software before running the project.

### Node.js

Download Node.js:

https://nodejs.org/

Verify installation:

```bash
node -v
```

```bash
npm -v
```

---

## 1. Clone the Repository

```bash
git clone https://github.com/MahnoorNaseer/LectureLens-AI.git
```

Navigate into the project directory:

```bash
cd LectureLens-AI
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Configure Environment Variables

Create a file named:

```
.env
```

inside the project root directory.

Add the following:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
APP_URL=http://localhost:3000
GEMINI_MODEL=gemini-2.5-flash
POLLING_INTERVAL_MS=5000
POLLING_TIMEOUT_MS=300000
```

Replace:

```
YOUR_GEMINI_API_KEY
```

with your own Google Gemini API key.

A free API key can be generated from Google AI Studio.

---

## 4. Start the Development Server

```bash
npm run dev
```

Open your browser and visit:

```
http://localhost:3000
```

---

# 📖 How to Use

1. Launch the application.
2. Enter your Gemini API key (or configure it using the `.env` file).
3. Upload a supported lecture audio or video file.
4. Wait while the lecture is processed.
5. Review the generated:
   - Transcript
   - Summary
   - Topics
   - Flashcards
   - Study Questions
   - Quiz
   - Key Takeaways

---

# 📦 Supported File Formats

LectureLens currently supports:

- MP3
- MP4
- WAV
- M4A
- WebM

---

# 📸 Screenshots

> Screenshots of the application will be added in future updates.

---

# 🌐 Deployment Guide

LectureLens AI is deployed using **Render**.

## Step 1 — Push Project to GitHub

```bash
git init

git add .

git commit -m "Initial commit"

git branch -M main

git remote add origin https://github.com/yourusername/LectureLens-AI.git

git push -u origin main
```

---

## Step 2 — Create a Render Account

Visit:

https://render.com/

Sign in using GitHub.

---

## Step 3 — Create a New Web Service

- Click **New +**
- Select **Web Service**
- Connect your GitHub repository

---

## Step 4 — Configure Build Settings

### Build Command

```bash
npm install && npm run build
```

### Start Command

```bash
npm run start
```

---

## Step 5 — Add Environment Variables

Inside the Render Dashboard, navigate to:

**Environment**

Add the following variables:

| Variable | Value |
|----------|-------|
| GEMINI_API_KEY | Your Gemini API Key |
| APP_URL | https://lecturelens-ai.onrender.com |
| GEMINI_MODEL | gemini-2.5-flash |
| POLLING_INTERVAL_MS | 5000 |
| POLLING_TIMEOUT_MS | 300000 |

---

## Step 6 — Deploy

Click **Deploy**.

Render will automatically:

- Install dependencies
- Build the project
- Start the server
- Generate a public URL

Live Application:

https://lecturelens-ai.onrender.com/

---

# 🔒 Security

For security reasons:

- Never commit your `.env` file.
- Never expose your Gemini API key publicly.
- Store API keys using deployment environment variables.

Your `.gitignore` should include:

```
.env
node_modules/
uploads/
dist/
```

---

# 🐛 Troubleshooting

## Invalid Gemini API Key

If you encounter:

```
API key not valid
```

Generate a new Gemini API key from Google AI Studio and update your `.env` file or application settings.

---

## Dependency Issues

Delete:

```
node_modules
```

and

```
package-lock.json
```

Then reinstall dependencies:

```bash
npm install
```

---

## Port Already in Use

If port **3000** is occupied, stop the running process or update the application's port configuration.

---

# 📊 Project Status

Current Version:

```
v1.0
```

Completed Features:

- ✅ Frontend Interface
- ✅ Backend API
- ✅ Google Gemini Integration
- ✅ File Upload Pipeline
- ✅ AI Transcript Generation
- ✅ Lecture Summarization
- ✅ Flashcard Generation
- ✅ Quiz Generation
- ✅ Study Question Generation
- ✅ Responsive Design
- ✅ Render Deployment

---

# 🙏 Acknowledgements

This project was built using:

- Google Gemini AI
- React
- TypeScript
- Express.js
- Node.js
- Vite
- Render
- GitHub

---

# 👩‍💻 Developer

**Mahnoor Naseer**

GitHub:  
https://github.com/MahnoorNaseer

Project Repository:  
https://github.com/MahnoorNaseer/LectureLens-AI

Live Application:  
https://lecturelens-ai.onrender.com/

---

# 📄 License

This project was developed as an educational and portfolio project. It is intended for learning, demonstration, and academic purposes.