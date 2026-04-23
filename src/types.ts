export interface Edge {
  source: string;
  target: string;
  capacity: number;
}

export interface GraphData {
  nodes: string[];
  edges: Edge[];
  source: string;
  sink: string;
}

export interface MaxFlowResult {
  max_flow: number;
  paths: Array<Array<[string, string]>>;
  edge_flows: Record<string, Record<string, {
    flow: number;
    capacity: number;
    residual: number;
  }>>;
  execution_time: number;
  algorithm_used?: string;
}

export interface NetworkStats {
  total_capacity: number;
  total_flow: number;
  utilization_rate: number;
  bottleneck_edges: Array<[string, string]>;
  num_nodes: number;
  num_edges: number;
}
