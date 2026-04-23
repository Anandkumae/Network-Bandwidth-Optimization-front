import React, { useState } from 'react';
import { GraphData } from '../types';

interface GraphBuilderProps {
  onGraphSubmit: (data: GraphData, algorithm: string) => void;
  loading: boolean;
}

const GraphBuilder: React.FC<GraphBuilderProps> = ({ onGraphSubmit, loading }) => {
  const [nodes, setNodes] = useState<string>('Source, A, B, C, D, Server');
  const [edges, setEdges] = useState<string>('Source,A,10\nSource,B,10\nA,C,5\nA,D,5\nB,D,7\nC,Server,8\nD,Server,10');
  const [source, setSource] = useState('Source');
  const [sink, setSink] = useState('Server');
  const [algorithm, setAlgorithm] = useState('ford_fulkerson');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Parse nodes
    const nodeList = nodes.split(',').map(n => n.trim()).filter(n => n);
    
    // Parse edges
    const edgeList = edges.split('\n').map(line => {
      const [source, target, capacity] = line.split(',').map(s => s.trim());
      return {
        source,
        target,
        capacity: parseInt(capacity) || 0
      };
    }).filter(edge => edge.source && edge.target && edge.capacity > 0);

    const graphData: GraphData = {
      nodes: nodeList,
      edges: edgeList,
      source,
      sink
    };

    onGraphSubmit(graphData, algorithm);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-4">Graph Builder</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Algorithm Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Algorithm
          </label>
          <select
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ford_fulkerson">Ford-Fulkerson</option>
            <option value="edmonds_karp">Edmonds-Karp</option>
          </select>
        </div>

        {/* Nodes Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nodes (comma-separated)
          </label>
          <textarea
            value={nodes}
            onChange={(e) => setNodes(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={2}
            placeholder="Source, A, B, C, D, Server"
          />
        </div>

        {/* Edges Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Edges (source,target,capacity - one per line)
          </label>
          <textarea
            value={edges}
            onChange={(e) => setEdges(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={6}
            placeholder="Source,A,10
Source,B,10
A,C,5
A,D,5
B,D,7
C,Server,8
D,Server,10"
          />
        </div>

        {/* Source and Sink */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Source Node
            </label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Source"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sink Node
            </label>
            <input
              type="text"
              value={sink}
              onChange={(e) => setSink(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Server"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Calculating...' : 'Calculate Max Flow'}
        </button>
      </form>

      {/* Quick Templates */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Templates</h3>
        <div className="space-y-2">
          <button
            onClick={() => {
              setNodes('Source, A, B, C, D, Server');
              setEdges('Source,A,10\nSource,B,10\nA,C,5\nA,D,5\nB,D,7\nC,Server,8\nD,Server,10');
              setSource('Source');
              setSink('Server');
            }}
            className="w-full text-left px-3 py-2 text-sm bg-gray-50 rounded-md hover:bg-gray-100"
          >
            Simple Network (6 nodes)
          </button>
          <button
            onClick={() => {
              setNodes('S, A, B, C, D, E, T');
              setEdges('S,A,16\nS,B,13\nA,C,12\nA,D,10\nB,C,14\nB,D,14\nC,E,20\nD,E,4\nE,T,4');
              setSource('S');
              setSink('T');
            }}
            className="w-full text-left px-3 py-2 text-sm bg-gray-50 rounded-md hover:bg-gray-100"
          >
            Classic Example
          </button>
        </div>
      </div>
    </div>
  );
};

export default GraphBuilder;
