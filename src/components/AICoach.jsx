import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { generateCoaching } from '../utils/geminiApi';
import { Brain, Star, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { getHistory } from '../utils/storage';

const AICoach = ({ topic, currentSessionResults }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCoaching = async () => {
      try {
        const history = getHistory();
        const data = await generateCoaching(topic, currentSessionResults, history);
        setAnalysis(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCoaching();
  }, [topic, currentSessionResults]);

  if (loading) {
    return (
      <div className="mt-12 bg-gray-900 rounded-3xl p-8 shadow-2xl relative overflow-hidden text-center min-h-[300px] flex flex-col justify-center items-center border border-gray-800">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="bg-indigo-500/20 p-4 rounded-full mb-6"
        >
          <Brain className="w-12 h-12 text-indigo-400" />
        </motion.div>
        <h3 className="text-xl font-bold text-white mb-2 tracking-wide">AI Coach Analyzing...</h3>
        <p className="text-indigo-200/60 max-w-sm mx-auto">Evaluating your conceptual grasp and generating personalized learning paths.</p>
        
        {/* Glassmorphic glow effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-600/20 rounded-full blur-[80px] pointer-events-none" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-12 bg-gray-900 rounded-3xl p-8 border border-red-900/50 text-center">
        <p className="text-red-400">Coach Error: {error}</p>
      </div>
    );
  }

  if (!analysis) return null;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="mt-12 bg-[#0A0A0A] rounded-3xl shadow-2xl border border-white/5 relative overflow-hidden p-6 sm:p-10"
    >
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6 relative z-10">
        <div className="bg-indigo-500/20 p-3 rounded-2xl border border-indigo-500/30">
          <Brain className="text-indigo-400 w-8 h-8" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">AI Learning Coach</h2>
          <p className="text-gray-400 text-sm mt-1">Deep conceptual analysis & personalized guidance</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
        
        {/* Left Column: Mastery & General Advice */}
        <div className="lg:col-span-1 space-y-6">
          <motion.div variants={itemVariants} className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-4">
              <Star className="text-yellow-400 w-5 h-5" />
              <h3 className="font-semibold text-gray-200">Estimated Mastery</h3>
            </div>
            <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
              {analysis.masteryLevel}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl">
            <div className="flex items-center gap-3 mb-4">
              <Lightbulb className="text-indigo-400 w-5 h-5" />
              <h3 className="font-semibold text-gray-200">How to Improve</h3>
            </div>
            <ul className="space-y-4">
              {analysis.personalizedAdvice.map((advice, i) => (
                <li key={i} className="flex gap-3 text-sm text-gray-300">
                  <span className="text-indigo-500 mt-0.5">•</span> 
                  <span className="leading-relaxed">{advice}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Right Columns: Strengths, Weaknesses, Insights */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <motion.div variants={itemVariants} className="space-y-4">
              <h3 className="font-semibold text-gray-200 flex items-center gap-2">
                <TrendingUp className="text-emerald-400 w-4 h-4" /> Strongest Concepts
              </h3>
              {analysis.strongestConcepts.map((item, i) => (
                <div key={i} className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl backdrop-blur-md">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-emerald-100">{item.concept}</span>
                    <span className="text-emerald-400 font-bold">{item.accuracy}%</span>
                  </div>
                  <div className="w-full bg-black/40 rounded-full h-1.5 mt-2">
                    <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: `${item.accuracy}%` }}></div>
                  </div>
                </div>
              ))}
              {analysis.strongestConcepts.length === 0 && (
                <div className="text-gray-500 text-sm italic">Not enough data to determine strengths yet.</div>
              )}
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-4">
              <h3 className="font-semibold text-gray-200 flex items-center gap-2">
                <AlertTriangle className="text-rose-400 w-4 h-4" /> Priority Review
              </h3>
              {analysis.weakestConcepts.map((item, i) => (
                <div key={i} className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl backdrop-blur-md">
                  <span className="font-medium text-rose-100 block mb-2">{item.concept}</span>
                  <p className="text-rose-200/70 text-xs leading-relaxed">{item.recommendation}</p>
                </div>
              ))}
              {analysis.weakestConcepts.length === 0 && (
                <div className="text-emerald-400/80 text-sm italic">No major weak concepts detected!</div>
              )}
            </motion.div>

          </div>

          {analysis.confidenceInsights && analysis.confidenceInsights.length > 0 && (
            <motion.div variants={itemVariants} className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl w-full">
              <h3 className="font-semibold text-gray-200 mb-4 text-sm uppercase tracking-widest text-indigo-400">Behavioral Insights</h3>
              <div className="space-y-3">
                {analysis.confidenceInsights.map((insight, i) => (
                  <div key={i} className="bg-black/20 p-3 rounded-lg border border-white/5 text-gray-300 text-sm flex gap-3 items-start">
                    <div className="text-indigo-400 mt-0.5">✦</div>
                    <p className="leading-snug">{insight}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </motion.div>
  );
};

export default AICoach;