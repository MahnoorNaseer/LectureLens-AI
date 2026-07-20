# 🎙️ LectureLens

## AI-Powered Lecture Analysis Platform

LectureLens is an AI-powered application that transforms lecture recordings into structured learning material. Users can upload lecture audio/video files, and the system uses Google's Gemini AI models to analyze the content and generate meaningful insights.

The goal of LectureLens is to reduce the effort required for manual note-taking and help students quickly understand long lectures through AI-generated summaries, key concepts, and learning resources.

---

# ✨ Features

## Current Features

✅ Upload lecture audio/video files
✅ Process lecture recordings using Gemini AI
✅ AI-based lecture understanding
✅ Generate summarized lecture content
✅ Extract important concepts and information
✅ Modern React-based user interface
✅ Backend API for lecture processing
✅ Local file handling system

---

# 🚀 Future Features

Planned improvements:

- User authentication
- Lecture history
- Cloud file storage
- AI-generated quizzes
- Flashcard generation
- PDF note export
- Multiple language support
- Lecture chapter segmentation
- Student dashboard

---

# 🏗️ System Architecture

```
                 User
                  |
                  |
            React Frontend
                  |
                  |
          Node.js Backend API
                  |
                  |
           Google Gemini API
                  |
                  |
        AI Lecture Processing
```

---

# 🛠️ Technology Stack

## Frontend

- React
- TypeScript
- Vite
- HTML5
- CSS

## Backend

- Node.js
- Express
- TypeScript

## Artificial Intelligence

- Google Gemini API
- Gemini Files API

## Development Tools

- Visual Studio Code
- npm
- Git
- GitHub

---

# 📂 Project Structure

```
lecturelens/

│
├── src/
│   ├── components/
│   ├── pages/
│   └── frontend files
│
├── server.ts
│   Backend server and API routes
│
├── uploads/
│   Temporary uploaded lecture files
│
├── package.json
│   Project dependencies and scripts
│
├── .env
│   Environment variables
│
├── vite.config.ts
│
└── README.md
```

---

# ⚙️ Local Installation Guide

Follow these steps to run LectureLens on your computer.

---

## Prerequisites

Install the following:

### Node.js

Download and install Node.js:

https://nodejs.org/

Check installation:

```bash
node -v
```

```bash
npm -v
```

---

# 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_LINK
```

Move into project folder:

```bash
cd lecturelens
```

---

# 2. Install Dependencies

Run:

```bash
npm install
```

This installs all required packages.

---

# 3. Configure Gemini API Key

LectureLens requires a Google Gemini API key.

Create an API key from Google AI Studio.

Add your key using either:

## Method 1: Application API Key Configuration

Open LectureLens and enter your Gemini API key.

OR

## Method 2: Environment Variables

Create a file:

```
.env
```

inside the project root.

Add:

```
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
APP_URL=http://localhost:3000
```

Replace:

```
YOUR_GEMINI_API_KEY
```

with your actual Gemini API key.

---

# 4. Start Application

Run:

```bash
npm run dev
```

The application will start at:

```
http://localhost:3000
```

Open this URL in your browser.

---

# 📤 Using LectureLens

1. Open the application.
2. Configure Gemini API key.
3. Upload lecture audio/video file.
4. Wait for AI processing.
5. View generated lecture analysis.

---

# 📦 Supported File Types

Currently tested:

- MP3
- MP4

Additional formats can be added later.

---

# 🌐 Deployment Guide

## Deployment Using Render

Render is used because it supports Node.js applications with environment variables.

---

## Step 1: Push Project to GitHub

Create a GitHub repository.

Example:

```
https://github.com/username/lecturelens
```

Push your project:

```bash
git init

git add .

git commit -m "Initial LectureLens project"

git branch -M main

git remote add origin YOUR_REPOSITORY_URL

git push -u origin main
```

---

# Step 2: Create Render Account

Visit:

https://render.com/

Sign in using GitHub.

---

# Step 3: Create Web Service

1. Click:

```
New +
```

2. Select:

```
Web Service
```

3. Connect your GitHub repository.

---

# Step 4: Configure Deployment

Use:

## Build Command

```
npm install && npm run build
```

## Start Command

```
npm run start
```

---

# Step 5: Add Environment Variables

In Render dashboard:

Go to:

```
Environment
```

Add:

```
GEMINI_API_KEY
```

Value:

```
Your Gemini API key
```

Add:

```
APP_URL
```

Value:

```
Your deployed Render URL
```

Example:

```
https://lecturelens.onrender.com
```

---

# Step 6: Deploy

Click:

```
Deploy
```

Render will:

- Install dependencies
- Build application
- Start server
- Generate public URL

Your application will become available at:

```
https://your-project-name.onrender.com
```

Add this link here:

```
Live Demo:
https://your-project-name.onrender.com
```

---

# 🔒 Security Notes

Important:

- Never upload `.env` to GitHub.
- Never expose Gemini API keys publicly.
- Store API keys using deployment environment variables.

Add `.env` to `.gitignore`:

```
.env
uploads/
node_modules/
```

---

# 🐛 Troubleshooting

## Gemini API Key Error

Error:

```
API key not valid
```

Solution:

- Generate a new Gemini API key.
- Verify the key is active.
- Restart application.

---

## Port Error

Change:

```
APP_URL
```

or verify server port configuration.

---

## Installation Problems

Delete:

```
node_modules
```

and:

```
package-lock.json
```

Then run:

```bash
npm install
```

---

# 📊 Development Status

Current Version:

```
v1.0
```

Completed:

✅ Frontend setup
✅ Backend setup
✅ Gemini integration
✅ File upload pipeline
✅ AI processing

---

# 👨‍💻 Developer

**Mahnoor Naseer**

AI-powered educational technology project.

---

# 📄 License

This project is created for educational purposes.
