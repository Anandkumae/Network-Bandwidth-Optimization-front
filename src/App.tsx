import React, { useState } from 'react';
import GraphBuilder from './components/GraphBuilder';
import GraphVisualization from './components/GraphVisualization';
import ResultsPanel from './components/ResultsPanel';
import { GraphData, MaxFlowResult } from './types';

const App: React.FC = () => {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [results, setResults] = useState<MaxFlowResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGraphSubmit = async (data: GraphData, algorithm: string) => {
    const normalizedSource = data.source.trim();
    const normalizedSink = data.sink.trim();
    const normalizedNodes = data.nodes.map((node) => node.trim()).filter(Boolean);

    if (!normalizedSource || !normalizedSink) {
      setErrorMessage('Source and sink are required.');
      setResults(null);
      return;
    }

    if (!normalizedNodes.includes(normalizedSource) || !normalizedNodes.includes(normalizedSink)) {
      setErrorMessage('Source and sink must exist in the nodes list.');
      setResults(null);
      return;
    }

    if (data.edges.length === 0) {
      setErrorMessage('Add at least one valid edge (source,target,capacity).');
      setResults(null);
      return;
    }

    const sanitizedData: GraphData = {
      nodes: normalizedNodes,
      edges: data.edges,
      source: normalizedSource,
      sink: normalizedSink
    };

    setGraphData(sanitizedData);
    setErrorMessage(null);
    setLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/max-flow?algorithm_type=${encodeURIComponent(algorithm)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nodes: sanitizedData.nodes,
          edges: sanitizedData.edges,
          source: sanitizedData.source,
          sink: sanitizedData.sink
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setResults(result);
        setErrorMessage(null);
      } else {
        let detail = 'Error calculating max flow';
        try {
          const errorPayload = await response.json();
          detail = errorPayload.detail || detail;
        } catch (_err) {
          // Fallback for non-JSON responses.
        }
        setResults(null);
        setErrorMessage(detail);
      }
    } catch (error) {
      setResults(null);
      setErrorMessage(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Network Bandwidth Optimization
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                Backend Status: 
              </span>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Graph Builder Sidebar */}
          <div className="lg:col-span-1">
            <GraphBuilder 
              onGraphSubmit={handleGraphSubmit}
              loading={loading}
            />
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {errorMessage}
              </div>
            )}

            {/* Graph Visualization */}
            {graphData && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold mb-4">Network Graph</h2>
                <GraphVisualization 
                  graphData={graphData}
                  results={results}
                />
              </div>
            )}

            {/* Results Panel */}
            {results && (
              <div className="bg-white rounded-lg shadow p-6">
                <ResultsPanel results={results} graphData={graphData} />
              </div>
            )}

            {/* Welcome Message */}
            {!graphData && (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Welcome to Network Optimization
                  </h3>
                  <p className="text-gray-500">
                    Build your network graph using the sidebar to calculate maximum flow and analyze bottlenecks.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
