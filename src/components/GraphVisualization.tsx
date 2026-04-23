import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { GraphData, MaxFlowResult } from '../types';

interface GraphVisualizationProps {
  graphData: GraphData;
  results: MaxFlowResult | null;
}

type SimNode = d3.SimulationNodeDatum & {
  id: string;
};

type SimLink = d3.SimulationLinkDatum<SimNode> & {
  source: string | SimNode;
  target: string | SimNode;
  capacity: number;
};

const GraphVisualization: React.FC<GraphVisualizationProps> = ({ graphData, results }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !graphData) return;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    const width = 600;
    const height = 400;

    // Create SVG
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    const nodes: SimNode[] = graphData.nodes.map((nodeId) => ({ id: nodeId }));
    const links: SimLink[] = graphData.edges.map((edge) => ({
      source: edge.source,
      target: edge.target,
      capacity: edge.capacity
    }));

    // Create force simulation with node objects (not plain strings)
    const simulation = d3.forceSimulation<SimNode>(nodes)
      .force('link', d3.forceLink<SimNode, SimLink>(links).id((d) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Create arrow markers
    svg.append('defs').selectAll('marker')
      .data(['normal', 'bottleneck', 'saturated'])
      .enter().append('marker')
      .attr('id', d => `arrow-${d}`)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', d => {
        if (d === 'bottleneck') return '#ef4444';
        if (d === 'saturated') return '#f59e0b';
        return '#10b981';
      });

    // Create links
    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .enter().append('line')
      .attr('class', 'link')
      .attr('stroke', d => {
        if (!results) return '#6b7280';

        const sourceId = typeof d.source === 'string' ? d.source : d.source.id;
        const targetId = typeof d.target === 'string' ? d.target : d.target.id;
        const flow = results.edge_flows[sourceId]?.[targetId]?.flow || 0;
        const capacity = d.capacity;

        if (flow >= capacity) return '#ef4444'; // Red for bottleneck
        if (flow > capacity * 0.8) return '#f59e0b'; // Orange for high utilization
        return '#10b981'; // Green for normal
      })
      .attr('stroke-width', d => Math.max(2, Math.min(6, d.capacity / 3)))
      .attr('marker-end', d => {
        if (!results) return 'url(#arrow-normal)';

        const sourceId = typeof d.source === 'string' ? d.source : d.source.id;
        const targetId = typeof d.target === 'string' ? d.target : d.target.id;
        const flow = results.edge_flows[sourceId]?.[targetId]?.flow || 0;
        const capacity = d.capacity;

        if (flow >= capacity) return 'url(#arrow-bottleneck)';
        if (flow > capacity * 0.8) return 'url(#arrow-saturated)';
        return 'url(#arrow-normal)';
      });

    // Create nodes
    const node = svg.append('g')
      .selectAll('circle')
      .data(nodes)
      .enter().append('circle')
      .attr('class', 'node')
      .attr('r', 20)
      .attr('fill', d => {
        if (d.id === graphData.source) return '#3b82f6'; // Blue for source
        if (d.id === graphData.sink) return '#ef4444'; // Red for sink
        return '#6b7280'; // Gray for others
      })
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .call(d3.drag<SVGCircleElement, SimNode>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended) as any);

    // Create node labels
    const nodeLabel = svg.append('g')
      .selectAll('text')
      .data(nodes)
      .enter().append('text')
      .attr('class', 'node-label')
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .attr('font-size', '12px')
      .text(d => d.id);

    // Create edge labels
    const edgeLabel = svg.append('g')
      .selectAll('text')
      .data(links)
      .enter().append('text')
      .attr('class', 'edge-label')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.3em')
      .attr('font-size', '10px')
      .attr('fill', '#374151')
      .text(d => {
        if (!results) return `${d.capacity}`;
        const sourceId = typeof d.source === 'string' ? d.source : d.source.id;
        const targetId = typeof d.target === 'string' ? d.target : d.target.id;
        const flow = results.edge_flows[sourceId]?.[targetId]?.flow || 0;
        return `${flow}/${d.capacity}`;
      });

    // Add tooltips
    const tooltip = d3.select('body').append('div')
      .attr('class', 'tooltip')
      .style('opacity', 0);

    node.on('mouseover', function(event: any, d: SimNode) {
      tooltip.transition()
        .duration(200)
        .style('opacity', .9);
      tooltip.html(`Node: ${d.id}`)
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 28) + 'px');
    })
    .on('mouseout', function() {
      tooltip.transition()
        .duration(500)
        .style('opacity', 0);
    });

    link.on('mouseover', function(event: any, d: SimLink) {
      const sourceId = typeof d.source === 'string' ? d.source : d.source.id;
      const targetId = typeof d.target === 'string' ? d.target : d.target.id;
      const flow = results?.edge_flows[sourceId]?.[targetId]?.flow || 0;
      const capacity = d.capacity;
      const utilization = capacity > 0 ? ((flow / capacity) * 100).toFixed(1) : '0';

      tooltip.transition()
        .duration(200)
        .style('opacity', .9);
      tooltip.html(`Edge: ${sourceId} → ${targetId}<br/>
                   Flow: ${flow}/${capacity}<br/>
                   Utilization: ${utilization}%`)
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 28) + 'px');
    })
    .on('mouseout', function() {
      tooltip.transition()
        .duration(500)
        .style('opacity', 0);
    });

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x || 0)
        .attr('y1', (d: any) => d.source.y || 0)
        .attr('x2', (d: any) => d.target.x || 0)
        .attr('y2', (d: any) => d.target.y || 0);

      node
        .attr('cx', (d: any) => d.x)
        .attr('cy', (d: any) => d.y);

      nodeLabel
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => d.y);

      edgeLabel
        .attr('x', (d: any) => ((d.source.x || 0) + (d.target.x || 0)) / 2)
        .attr('y', (d: any) => ((d.source.y || 0) + (d.target.y || 0)) / 2);
    });

    // Drag functions
    function dragstarted(event: any, d: SimNode) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: SimNode) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: SimNode) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
      tooltip.remove();
    };
  }, [graphData, results]);

  return (
    <div className="graph-container">
      <svg ref={svgRef}></svg>
      
      {/* Legend */}
      <div className="mt-4 p-4 bg-gray-50 rounded-md">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Legend</h4>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            <span>Source Node</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span>Sink Node</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-1 bg-green-500"></div>
            <span>Normal Flow</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-1 bg-orange-500"></div>
            <span>High Utilization</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-1 bg-red-500"></div>
            <span>Bottleneck</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-gray-600">flow/capacity</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GraphVisualization;
