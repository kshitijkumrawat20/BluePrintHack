import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, BookOpen, Lightbulb, Loader2, Target } from 'lucide-react';
import { generateExplanation } from '../utils/geminiApi';

const QuizCard = ({ question, currentNum, totalNum, onNext }) => {
  const [selected, setSelected] = useState(null);
  
  // Explanation states
  const [activeMode, setActiveMode] = useState(null);
  const [explanationCache, setExplanationCache] = useState({});
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [explainError, setExplainError] = useState('');

  const handleSelect = (optionKey) => {
    if (selected) return; // Prevent multiple selections
    setSelected(optionKey);
  };

  const handleNext = () => {
    onNext({
      ...question,
      userAnswer: selected,
      isCorrect: selected === question.correct
    });
    setSelected(null);
    setActiveMode(null);
    setExplanationCache({});
    setLoadingExplain(false);
    setExplainError('');
  };

  const handleExplain = async (mode) => {
    if (explanationCache[mode]) {
      setActiveMode(mode);
      return;
    }
    
    setLoadingExplain(true);
    setActiveMode(mode);
    setExplainError('');
    
    try {
      const wrongAnswerText = question.options[selected];
      const correctAnswerText = question.options[question.correct];
      const result = await generateExplanation(question, wrongAnswerText, correctAnswerText, mode);
      setExplanationCache(prev => ({ ...prev, [mode]: result }));
    } catch (err) {
      setExplainError('Failed to generate explanation. Please try again.');
    } finally {
      setLoadingExplain(false);
    }
  };

  const isWrongAnswer = selected && selected !== question.correct;

  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 my-8">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">
          Question {currentNum} of {totalNum}
        </span>
        <span className="text-sm font-medium text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
          {question.concept}
        </span>
      </div>

      <h2 className="text-xl font-medium text-gray-900 mb-8 leading-relaxed">
        {question.question}
      </h2>

      <div className="space-y-3">
        {['A', 'B', 'C', 'D'].map((key) => {
          const isSelected = selected === key;
          const isCorrect = key === question.correct;
          const showCorrect = selected && isCorrect;
          const showWrong = selected && isSelected && !isCorrect;

          let btnClass = "w-full text-left p-4 rounded-xl border transition-all duration-200 ";
          
          if (!selected) {
            btnClass += "border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 text-gray-700";
          } else if (showCorrect) {
            btnClass += "border-green-500 bg-green-50 text-green-800";
          } else if (showWrong) {
            btnClass += "border-red-500 bg-red-50 text-red-800";
          } else {
            btnClass += "border-gray-100 bg-gray-50 text-gray-400 opacity-50";
          }

          return (
            <button
              key={key}
              onClick={() => handleSelect(key)}
              disabled={!!selected}
              className={btnClass}
            >
              <span className="font-semibold mr-3">{key}.</span> 
              {question.options[key]}
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {isWrongAnswer && (
          <motion.div 
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6 overflow-hidden"
          >
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 relative z-0">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <h4 className="text-gray-100 font-semibold flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-indigo-400" />
                AI Teaching Assistant
              </h4>
              
              <div className="flex flex-wrap gap-2 mb-4">
                <button
                  onClick={() => handleExplain('simply')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeMode === 'simply' ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700'
                  }`}
                >
                  <Sparkles className="w-4 h-4" /> Explain Simply
                </button>
                <button
                  onClick={() => handleExplain('beginner')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeMode === 'beginner' ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700'
                  }`}
                >
                  <BookOpen className="w-4 h-4" /> Teach Like Beginner
                </button>
                <button
                  onClick={() => handleExplain('analogy')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeMode === 'analogy' ? 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]' : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700'
                  }`}
                >
                  <Lightbulb className="w-4 h-4" /> Real-Life Analogy
                </button>
              </div>

              <AnimatePresence mode="wait">
                {activeMode && (
                  <motion.div
                    key={activeMode}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-black/40 border border-white/10 rounded-xl p-5 mt-4 min-h-[100px] flex flex-col justify-center"
                  >
                    {loadingExplain && !explanationCache[activeMode] ? (
                      <div className="flex items-center justify-center gap-3 text-indigo-400">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-sm font-medium animate-pulse">Generating your custom explanation...</span>
                      </div>
                    ) : explainError ? (
                      <p className="text-red-400 text-sm text-center">{explainError}</p>
                    ) : (
                      <p className="text-gray-300 leading-relaxed text-sm">
                        {explanationCache[activeMode]}
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {selected && (
        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleNext}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-sm transition-colors"
          >
            {currentNum === totalNum ? "View Results" : "Next Question"}
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizCard;
