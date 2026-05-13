import React, { useRef, useEffect, useState, useCallback } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { motion, AnimatePresence } from 'framer-motion';
import { Network, X, Info, TrendingUp, AlertTriangle, Crosshair } from 'lucide-react';
import { getHistory } from '../utils/storage';

export default function KnowledgeGraph({ onClose }) {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState(null);
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const fgRef = useRef();

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const history = getHistory();
    const sessions = history.sessions || [];
    const mainTopic = history.topic || 'Knowledge Base';

    const aggregated = {};
    
    // Parse conceptStats if available, otherwise fallback to guessing from weakConcepts (backward compatibility)
    sessions.forEach(session => {
      if (session.conceptStats) {
        Object.entries(session.conceptStats).forEach(([concept, stats]) => {
          if (!aggregated[concept]) {
            aggregated[concept] = { correct: 0, total: 0 };
          }
          aggregated[concept].correct += stats.correct;
          aggregated[concept].total += stats.total;
        });
      } else if (session.weakConcepts) {
        // Fallback for sessions recorded before we added conceptStats tracking
        session.weakConcepts.forEach(c => {
          if (!aggregated[c]) aggregated[c] = { correct: 0, total: 1 };
          aggregated[c].total += 1; // Count as a failure
        });
      }
    });

    const nodes = [];
    const links = [];

    // Root Hub Node
    nodes.push({
      id: 'root',
      name: mainTopic,
      group: 'root',
      val: 20, 
      color: '#6366f1' // Indigo
    });

    Object.entries(aggregated).forEach(([concept, stats]) => {
      const accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
      let color = '#ef4444'; // Red
      let group = 'weak';
      
      if (accuracy >= 70) {
        color = '#10b981'; // Green
        group = 'mastered';
      } else if (accuracy >= 40) {
        color = '#f59e0b'; // Amber
        group = 'medium';
      }

      const nodeSize = Math.min(15, 6 + (stats.total * 1.5));

      nodes.push({
        id: concept,
        name: concept,
        group,
        val: nodeSize,
        accuracy,
        stats,
        color
      });

      links.push({
        source: 'root',
        target: concept,
        value: 1 // Link thickness
      });
    });

    setGraphData({ nodes, links });

    // Focus randomly after init to show animation
    setTimeout(() => {
      if(fgRef.current) {
        fgRef.current.d3Force('charge').strength(-150);
        fgRef.current.zoomToFit(400, 50);
      }
    }, 100);

  }, []);

  const paintNode = useCallback((node, ctx, globalScale) => {
    const label = node.name;
    const fontSize = Math.max(12 / globalScale, 4);
    ctx.font = `${fontSize}px Inter, Sans-Serif`;

    // Glow Effect
    ctx.shadowColor = node.color;
    ctx.shadowBlur = 15 * globalScale;
    
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.val, 0, 2 * Math.PI, false);
    ctx.fillStyle = node.id === 'root' ? '#ffffff' : node.color;
    ctx.fill();
    
    ctx.shadowBlur = 0; // Reset

    // Label
    const textYOffset = node.val + 6 + (fontSize / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillText(label, node.x, node.y + textYOffset);
    
    // Selection Ring
    if (selectedNode && selectedNode.id === node.id) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.val + 4, 0, 2 * Math.PI, false);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 / globalScale;
      ctx.stroke();
    }
  }, [selectedNode]);

  const handleNodeClick = useCallback((node) => {
    if (node.id === 'root') {
      setSelectedNode(null);
      if(fgRef.current) fgRef.current.zoomToFit(400, 50);
      return;
    }
    setSelectedNode(node);
    
    if (fgRef.current) {
      fgRef.current.centerAt(node.x, node.y, 1000);
      fgRef.current.zoom(3, 1000);
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#050505] overflow-hidden font-sans">
      {/* Abstract Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-rose-600/10 rounded-full blur-[120px]" />
      </div>

      {/* Close Button Header */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-10 pointer-events-none">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500/20 p-2 rounded-xl border border-indigo-500/30">
            <Network className="text-indigo-400 w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight drop-shadow-md">Knowledge Graph</h2>
        </div>
        <button 
          onClick={onClose}
          className="pointer-events-auto bg-white/10 hover:bg-white/20 p-3 rounded-full text-white backdrop-blur-md transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* The Force Graph */}
      <div className="absolute inset-0 cursor-move">
        <ForceGraph2D
          ref={fgRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          nodeCanvasObject={paintNode}
          linkColor={() => 'rgba(255,255,255,0.1)'}
          linkWidth={link => link.value}
          onNodeClick={handleNodeClick}
          cooldownTicks={100}
        />
      </div>

      {/* Interactive Selection Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.95 }}
            className="absolute bottom-8 right-8 w-80 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl z-20 pointer-events-auto"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-white capitalize pr-4">{selectedNode.name}</h3>
              <div 
                className="w-4 h-4 rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]" 
                style={{ backgroundColor: selectedNode.color, boxShadow: `0 0 15px ${selectedNode.color}` }}
              />
            </div>

            <div className="space-y-4">
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
                  <Crosshair className="w-4 h-4" /> Mastery Accuracy
                </div>
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r" style={{ backgroundImage: `linear-gradient(to right, #fff, ${selectedNode.color})` }}>
                  {Math.round(selectedNode.accuracy)}%
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/5 rounded-xl p-3 border border-white/5 text-center">
                  <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">Attempts</div>
                  <div className="text-lg font-bold text-gray-200">{selectedNode.stats.total}</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/5 text-center">
                  <div className="text-gray-400 text-xs uppercase tracking-wider mb-1">Correct</div>
                  <div className="text-lg font-bold text-gray-200">{selectedNode.stats.correct}</div>
                </div>
              </div>

              <div className="pt-2 text-sm text-gray-400 leading-relaxed">
                {selectedNode.accuracy >= 70 ? 
                  "You're dominating this concept. Keep it up!" : 
                  selectedNode.accuracy >= 40 ? 
                  "You're on the right track, but need a bit more practice." : 
                  "This is a high-priority weak spot. Focus your revision here!"}
              </div>
            </div>
            
            <button 
              onClick={() => {
                setSelectedNode(null);
                if(fgRef.current) fgRef.current.zoomToFit(400, 50);
              }}
              className="mt-6 w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-medium transition-colors"
            >
              Clear Selection
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
