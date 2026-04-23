import React from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { GraphData, MaxFlowResult } from '../types';

interface ResultsPanelProps {
  results: MaxFlowResult;
  graphData: GraphData | null;
}

type EdgeRow = {
  source: string;
  target: string;
  flow: number;
  capacity: number;
};

const ResultsPanel: React.FC<ResultsPanelProps> = ({ results, graphData }) => {
  const edgeFlows = results?.edge_flows || {};
  const paths = results?.paths || [];

  const edgeRows: EdgeRow[] = [];
  Object.keys(edgeFlows).forEach((source) => {
    const targets = edgeFlows[source] || {};
    Object.keys(targets).forEach((target) => {
      const edgeData = targets[target];
      edgeRows.push({
        source,
        target,
        flow: edgeData.flow,
        capacity: edgeData.capacity
      });
    });
  });

  const totalCapacity = edgeRows.reduce((sum, row) => sum + row.capacity, 0);
  const totalFlow = edgeRows.reduce((sum, row) => sum + row.flow, 0);
  const utilizationRate = totalCapacity > 0 ? (totalFlow / totalCapacity) * 100 : 0;
  const bottlenecks = edgeRows.filter((row) => row.flow >= row.capacity);
  const algorithmLabel = results.algorithm_used === 'ford_fulkerson' ? 'Ford-Fulkerson' : 'Edmonds-Karp';

  const downloadPdfReport = () => {
    const doc = new jsPDF();
    const createdAt = new Date();
    const pageWidth = doc.internal.pageSize.getWidth();
    let cursorY = 20;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Network Bandwidth Optimization Report', 14, cursorY);

    cursorY += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Generated: ${createdAt.toLocaleString()}`, 14, cursorY);

    cursorY += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Graph Information', 14, cursorY);

    cursorY += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Source Node: ${graphData?.source || 'N/A'}`, 14, cursorY);
    cursorY += 6;
    doc.text(`Sink Node: ${graphData?.sink || 'N/A'}`, 14, cursorY);
    cursorY += 6;
    doc.text(`Nodes (${graphData?.nodes.length || 0}): ${(graphData?.nodes || []).join(', ') || 'N/A'}`, 14, cursorY);

    cursorY += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Calculation Summary', 14, cursorY);

    autoTable(doc, {
      startY: cursorY + 4,
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 10 },
      head: [['Metric', 'Value']],
      body: [
        ['Algorithm', algorithmLabel],
        ['Maximum Flow', String(results.max_flow)],
        ['Total Flow', String(totalFlow)],
        ['Total Capacity', String(totalCapacity)],
        ['Utilization Rate', `${utilizationRate.toFixed(1)}%`],
        ['Execution Time', `${(results.execution_time * 1000).toFixed(2)} ms`],
        ['Augmenting Paths Found', String(paths.length)],
        ['Bottleneck Edges', String(bottlenecks.length)]
      ]
    });

    cursorY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Augmenting Paths', 14, cursorY);

    cursorY += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    if (paths.length === 0) {
      doc.text('No augmenting paths found.', 14, cursorY);
      cursorY += 6;
    } else {
      paths.forEach((path, pathIndex) => {
        const pathText = `Path ${pathIndex + 1}: ${path.map(([from, to]) => `${from} -> ${to}`).join(', ')}`;
        const wrapped = doc.splitTextToSize(pathText, pageWidth - 28);
        if (cursorY + wrapped.length * 5 > 275) {
          doc.addPage();
          cursorY = 20;
        }
        doc.text(wrapped, 14, cursorY);
        cursorY += wrapped.length * 5 + 1;
      });
    }

    if (bottlenecks.length > 0) {
      if (cursorY > 235) {
        doc.addPage();
        cursorY = 20;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Bottleneck Edges', 14, cursorY);

      autoTable(doc, {
        startY: cursorY + 4,
        theme: 'striped',
        styles: { font: 'helvetica', fontSize: 10 },
        head: [['From', 'To']],
        body: bottlenecks.map((edge) => [edge.source, edge.target])
      });
      cursorY = (doc as any).lastAutoTable.finalY + 8;
    }

    if (cursorY > 210) {
      doc.addPage();
      cursorY = 20;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Edge Flow Details', 14, cursorY);

    autoTable(doc, {
      startY: cursorY + 4,
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 9 },
      head: [['From', 'To', 'Flow', 'Capacity', 'Residual', 'Utilization']],
      body: edgeRows.map((row) => {
        const residual = row.capacity - row.flow;
        const rowUtilization = row.capacity > 0 ? (row.flow / row.capacity) * 100 : 0;
        return [
          row.source,
          row.target,
          String(row.flow),
          String(row.capacity),
          String(residual),
          `${rowUtilization.toFixed(1)}%`
        ];
      })
    });

    doc.save(`network-report-${Date.now()}.pdf`);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Results</h2>
        <button
          type="button"
          onClick={downloadPdfReport}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
        >
          Download PDF Report
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-blue-600">{results.max_flow}</div>
          <div className="text-sm text-blue-600">Max Flow</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-green-600">{totalFlow}</div>
          <div className="text-sm text-green-600">Total Flow</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-yellow-600">{utilizationRate.toFixed(1)}%</div>
          <div className="text-sm text-yellow-600">Utilization</div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg">
          <div className="text-2xl font-bold text-red-600">{bottlenecks.length}</div>
          <div className="text-sm text-red-600">Bottlenecks</div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Performance</h3>
        <div className="bg-gray-50 p-4 rounded-lg grid grid-cols-2 gap-4">
          <div className="text-sm text-gray-700">
            Algorithm: {algorithmLabel}
          </div>
          <div className="text-sm text-gray-700">
            Execution Time: {(results.execution_time * 1000).toFixed(2)} ms
          </div>
          <div className="text-sm text-gray-700">Paths Found: {paths.length}</div>
          <div className="text-sm text-gray-700">Total Edges: {edgeRows.length}</div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Augmenting Paths</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {paths.map((path, pathIndex) => (
            <div key={pathIndex} className="bg-gray-50 p-3 rounded-md text-sm text-gray-700">
              Path {pathIndex + 1}:{' '}
              {path.map((edge, edgeIndex) => {
                const from = edge[0];
                const to = edge[1];
                const suffix = edgeIndex < path.length - 1 ? ', ' : '';
                return (
                  <span key={edgeIndex}>
                    {from} to {to}
                    {suffix}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-md font-medium text-gray-900 mb-3">Edge Flow Details</h3>
        <div className="bg-gray-50 rounded-md overflow-hidden">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">From</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">To</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Flow</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {edgeRows.map((row) => (
                <tr key={row.source + '-' + row.target}>
                  <td className="px-4 py-2 text-sm text-gray-900">{row.source}</td>
                  <td className="px-4 py-2 text-sm text-gray-900">{row.target}</td>
                  <td className="px-4 py-2 text-sm text-gray-900">{row.flow}</td>
                  <td className="px-4 py-2 text-sm text-gray-900">{row.capacity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ResultsPanel;
