// src/utils/storage.js

const STORAGE_KEY = 'adaptlearn_history';

export const getHistory = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : { sessions: [] };
};

export const saveSession = (topic, score, total, weakConcepts, conceptStats = {}) => {
  const history = getHistory();
  
  if (!history.topic) {
    history.topic = topic;
  }
  
  history.sessions.push({
    date: new Date().toISOString(),
    score,
    total,
    weakConcepts,
    conceptStats
  });
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
};

export const clearHistory = () => {
  localStorage.removeItem(STORAGE_KEY);
};
