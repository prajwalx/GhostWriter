## 🛸 GhostWriter: The OS-Level AI Snip Tool
GhostWriter is a high-performance desktop utility built with Electron, React, and Gemini AI. It allows you to "snip" any part of your screen—be it a buggy stack trace, a complex code block on YouTube, or an uncopyable PDF—and instantly receive AI-powered fixes, refactors, or explanations.

## ✨ The "Magic" Workflow
Trigger: Hit Cmd + Shift + G from any application.

Snip: Drag over the text or code you want to process.

Ghost: Watch the Cyberpunk-themed overlay extract text via OCR and consult the AI.

Solve: Get a formatted Markdown response with a one-click "Copy Fix" button.

## 🛠️ Technical Powerhouse
Electron & React: Seamless desktop integration with a modern MUI Material UI.

Cross-Platform OCR: Uses Tesseract.js in a dedicated renderer worker to prevent UI blocking.

Gemini Pro API: Leverages state-of-the-art LLMs for context-aware code refactoring.

System Integration: Custom wrappers for desktopCapturer and globalShortcut to ensure smooth performance across macOS and Windows.

Glassmorphism UI: Advanced CSS backdrop-filter effects and neon animations for a premium developer experience.

## 🚀 Key Features
Smart Fix: Automatically detects bugs and provides optimized refactors.

Contextual Explain: Explains complex logic in plain English.

Doc Generator: Creates JSDocs or TypeScript interfaces from raw code.

Privacy First: All OCR processing happens locally on your machine. 

## 📦 Installation (Dev Mode)
Clone the repo: git clone https://github.com/prajwalx/GhostWriter

Install dependencies: npm install

Add your Gemini API Key to .env

Start the app: npm start

## 🏗️ Why I Built This
GhostWriter was built to eliminate the friction between "seeing a problem" and "consulting an AI." It demonstrates mastery over multi-window Electron architecture, IPC communication, and integrating hardware-level APIs with cloud-based AI services.

## License

[AGPL-3.0-only](https://github.com/prajwalx/GhostWriter/blob/main/LICENSE).
