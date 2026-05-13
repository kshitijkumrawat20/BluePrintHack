import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Network } from 'lucide-react';
import Heatmap from './Heatmap';
import AICoach from './AICoach';
import { getHistory } from '../utils/storage';

const Dashboard = ({ currentSessionResults, onRetake, onNewTopic, onViewGraph }) => {
  const history = getHistory();
  const sessions = history.sessions || [];

  // Recalculate concept stats across all history for this topic OR just current session
  // Depending on requirements, we'll combine current session with history for full heatmap.
  const conceptStats = {};
  let totalCorrect = 0;
  let totalQuestions = 0;

  currentSessionResults.forEach(r => {
    if (!conceptStats[r.concept]) {
      conceptStats[r.concept] = { correct: 0, total: 0 };
    }
    conceptStats[r.concept].total += 1;
    totalQuestions += 1;
    if (r.isCorrect) {
      conceptStats[r.concept].correct += 1;
      totalCorrect += 1;
    }
  });

  const masteryPercent = totalQuestions > 0 ? (totalCorrect / totalQuestions) * 100 : 0;
  const conceptsToReview = Object.values(conceptStats).filter(s => (s.correct / s.total) < 0.6).length;

  const chartData = sessions.map((s, index) => ({
    name: `Quiz ${index + 1}`,
    mastery: Math.round((s.score / s.total) * 100)
  }));

  // Add current session if it's not already saved in history via a parent component
  // Typically, parent saves session before rendering Dashboard. We assume it's saved.

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      
      {/* A. Score Summary */}
      <div className="flex justify-between items-end mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Your Learning Dashboard</h2>
        <button 
          onClick={onViewGraph}
          className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-xl text-sm font-semibold transition-colors border border-indigo-200 shadow-sm"
        >
          <Network className="w-4 h-4" /> View Knowledge Graph
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <span className="text-sm font-medium text-gray-400 uppercase tracking-widest mb-1">Score</span>
          <span className="text-4xl font-bold text-gray-800">{totalCorrect} <span className="text-xl text-gray-400">/ {totalQuestions}</span></span>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <span className="text-sm font-medium text-gray-400 uppercase tracking-widest mb-1">Mastery</span>
          <span className="text-4xl font-bold text-indigo-600">{Math.round(masteryPercent)}%</span>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <span className="text-sm font-medium text-gray-400 uppercase tracking-widest mb-1">To Review</span>
          <span className="text-4xl font-bold text-red-500">{conceptsToReview}</span>
        </div>
      </div>

      {/* B. Heatmap */}
      <Heatmap conceptStats={conceptStats} />

      {/* C. Mastery Trend Chart */}
      {chartData.length > 1 && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Mastery Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Line type="monotone" dataKey="mastery" stroke="#4f46e5" strokeWidth={3} dot={{r: 6, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff'}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* D. AI Learning Coach */}
      <AICoach topic={history.topic} currentSessionResults={currentSessionResults} />

      {/* Actions */}
      <div className="flex gap-4 pt-4">
        <button 
          onClick={onRetake}
          className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-medium text-lg transition-colors shadow-sm"
        >
          Retake Quiz (Focus on Weak Spots)
        </button>
        <button 
          onClick={onNewTopic}
          className="flex-1 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 py-4 rounded-xl font-medium text-lg transition-colors shadow-sm"
        >
          New Topic
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
