# AdaptLearn

**What it does in one line:** You paste a topic or upload your notes → AI generates a quiz → tracks what you get wrong → keeps re-testing those weak spots until you actually know them while providing dynamic interactive visual progress.

---

### How it solves the problem

Every student studies by passively re-reading notes. There's no tight feedback loop, and students often don't realize what they don't know until the actual exam. At the same time, existing quiz applications like Kahoot or Quizlet typically provide static questions with no adaptation to the student's personal weaknesses.

AdaptLearn resolves this with a **learn → test → evaluate gaps → visualize progress → retest cycle**.
- **Topic Input:** Quickly generate MCQs by simply typing a topic name.
- **Adaptive Quiz Engine:** Questions track your exact concepts and measure confidence. Wrong answers are sent to a "weak pool".
- **AI-Powered Explanations:** Real-time contextual explanations for incorrect answers using "Simple", "Beginner", or "Analogy" modalities.
- **AI Learning Coach:** Delivers personalized, empathetic, and actionable feedback post-quiz based on your exact performance data and trends.
- **Mastery Heatmap & Knowledge Graph:** A completely interactive node-based visual representation of mastered vs. struggling concepts.
- **Session Persistence:** State is managed via the browser's \localStorage\, maintaining a complete local profile of your learning history without an invasive signup.

---

### Tech Stack

- **Frontend:** React + Vite
- **Styling:** Tailwind CSS v4 (Glassmorphism & dark aesthetics)
- **Animations:** Framer Motion
- **AI Generation:** Google Gemini API (\gemini-3.1-flash-lite\) via \@google/genai\
- **Visualizations:** Recharts for mastery trends & \eact-force-graph-2d\ for the Knowledge Graph
- **Storage:** LocalStorage (No backend needed)
- **Icons:** Lucide React

---

### Setup Instructions

1. Clone or download this repository.
2. Ensure you have Node.js installed.
3. Open your terminal in the project directory and install dependencies:
   \\\ash
   npm install
   \\\
4. Create an environment configuration:
   Create a \.env\ file in the root directory and insert your Google Gemini API Key:
   \\\ash
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   \\\
5. Start the development server:
   \\\ash
   npm run dev
   \\\

---

*Built with ♥ for the hackathon submission*
