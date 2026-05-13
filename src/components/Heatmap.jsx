import React from 'react';

const Heatmap = ({ conceptStats }) => {
  // conceptStats format: { "conceptName": { correct: 2, total: 3 } }
  
  const concepts = Object.keys(conceptStats).map(key => {
    const stat = conceptStats[key];
    const accuracy = stat.total > 0 ? (stat.correct / stat.total) * 100 : 0;
    return { name: key, accuracy, ...stat };
  });

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Concept Mastery Heatmap</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {concepts.map((c, i) => {
          let bgColor = "bg-red-500";
          let textColor = "text-red-50";
          if (c.accuracy >= 70) {
            bgColor = "bg-green-500";
            textColor = "text-green-50";
          } else if (c.accuracy >= 40) {
            bgColor = "bg-amber-500";
            textColor = "text-amber-50";
          }

          return (
            <div key={i} className={`${bgColor} ${textColor} p-4 rounded-xl flex flex-col justify-between aspect-square`}>
              <span className="font-medium text-sm capitalize leading-tight mb-2">{c.name}</span>
              <div>
                <span className="text-2xl font-bold">{Math.round(c.accuracy)}%</span>
                <div className="text-xs opacity-80 mt-1">{c.correct}/{c.total} correct</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Heatmap;
