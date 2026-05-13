import React, { useState, useEffect } from 'react';
import { generateQuiz } from './utils/geminiApi';
import { getHistory, saveSession, clearHistory } from './utils/storage';
import QuizCard from './components/QuizCard';
import Dashboard from './components/Dashboard';
import KnowledgeGraph from './components/KnowledgeGraph';
import { BrainCircuit, Loader2 } from 'lucide-react';

function App() {
  const [screen, setScreen] = useState('home'); // home | quiz | loading | results | graph
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [sessionResults, setSessionResults] = useState([]);
  const [error, setError] = useState('');
  const [hasHistory, setHasHistory] = useState(false);
  const [lastTopic, setLastTopic] = useState('');

  useEffect(() => {
    const history = getHistory();
    if (history.topic) {
      setHasHistory(true);
      setLastTopic(history.topic);
    }
  }, [screen]);

  const handleGenerate = async (focusWeakConcepts = false) => {
    if (!topic.trim()) {
      setError('Please enter a topic or paste notes.');
      return;
    }
    setError('');
    setScreen('loading');
    
    try {
      let weakConcepts = [];
      if (focusWeakConcepts) {
        const conceptStats = {};
        sessionResults.forEach(r => {
          if (!conceptStats[r.concept]) conceptStats[r.concept] = { correct: 0, total: 0 };
          conceptStats[r.concept].total += 1;
          if (r.isCorrect) conceptStats[r.concept].correct += 1;
        });
        weakConcepts = Object.keys(conceptStats).filter(c => (conceptStats[c].correct / conceptStats[c].total) < 0.6);
      }

      const generatedQuestions = await generateQuiz(topic, numQuestions, weakConcepts);
      
      setQuestions(generatedQuestions);
      setCurrentQuestionIndex(0);
      setSessionResults([]);
      setScreen('quiz');
    } catch (err) {
      setError(err.message || 'Failed to generate quiz. Please try again.');
      setScreen('home');
    }
  };

  const handleNextQuestion = (result) => {
    const newResults = [...sessionResults, result];
    setSessionResults(newResults);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      const totalCorrect = newResults.filter(r => r.isCorrect).length;
      
      const stats = {};
      newResults.forEach(r => {
        if (!stats[r.concept]) stats[r.concept] = { correct: 0, total: 0 };
        stats[r.concept].total += 1;
        if (r.isCorrect) stats[r.concept].correct += 1;
      });
      const weak = Object.keys(stats).filter(c => (stats[c].correct / stats[c].total) < 0.6);

      saveSession(topic, totalCorrect, questions.length, weak, stats);
      setScreen('results');
    }
  };

  const handleContinue = () => {
    const history = getHistory();
    setTopic(history.topic);
  };

  const handleNewTopic = () => {
    clearHistory();
    setTopic('');
    setHasHistory(false);
    setScreen('home');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-indigo-100">
      <header className="bg-white border-b border-gray-100 p-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center gap-3 cursor-pointer" onClick={() => setScreen('home')}>
          <div className="bg-indigo-600 p-2 rounded-xl">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
            AdaptLearn
          </h1>
        </div>
      </header>

      <main className="p-4 sm:p-8">
        {screen === 'home' && (
          <div className="max-w-2xl mx-auto mt-12 bg-white p-8 sm:p-10 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-violet-500" />
            <h2 className="text-3xl font-bold text-gray-900 mb-2">What do you want to master today?</h2>
            <p className="text-gray-500 mb-8">Paste your notes or type a topic, and AI will build a personalized adaptive quiz.</p>
            
            {hasHistory && (
              <div className="mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-indigo-900">Welcome back!</h4>
                  <p className="text-sm text-indigo-700">Your last topic was <span className="font-bold">{lastTopic}</span></p>
                </div>
                <button onClick={handleContinue} className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  Load Topic
                </button>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <textarea
                  className="w-full h-40 p-4 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all resize-none text-gray-700 text-lg"
                  placeholder="Enter a topic like 'Photosynthesis' or paste your notes here..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="text-gray-600 font-medium">How many questions?</label>
                <select 
                  className="p-3 pr-8 rounded-xl border border-gray-200 focus:border-indigo-500 outline-none bg-gray-50 text-gray-700 font-medium"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                >
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                  <option value={15}>15 Questions</option>
                </select>
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-100">
                  {error}
                </div>
              )}

              <button
                onClick={() => handleGenerate(false)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold text-lg shadow-sm hover:shadow-md transition-all flex justify-center items-center gap-2 mt-4"
              >
                Generate Quiz
              </button>
            </div>
          </div>
        )}

        {screen === 'loading' && (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mb-6" />
            <h2 className="text-2xl font-bold text-gray-800">Generating your adaptive quiz...</h2>
            <p className="text-gray-500 mt-2">Analyzing concepts and crafting questions</p>
          </div>
        )}

        {screen === 'quiz' && questions.length > 0 && (
          <QuizCard 
            question={questions[currentQuestionIndex]}
            currentNum={currentQuestionIndex + 1}
            totalNum={questions.length}
            onNext={handleNextQuestion}
          />
        )}

        {screen === 'results' && (
          <Dashboard 
            currentSessionResults={sessionResults}
            onRetake={() => handleGenerate(true)}
            onNewTopic={handleNewTopic}
            onViewGraph={() => setScreen('graph')}
          />
        )}
      </main>

      {/* Full Screen Graph */}
      {screen === 'graph' && (
        <KnowledgeGraph onClose={() => setScreen('results')} />
      )}
    </div>
  );
}

export default App;
