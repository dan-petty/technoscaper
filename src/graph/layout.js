// Places a graph on the ground plane with ELK (layered, nested groups, orthogonal edges). Mermaid x is world x, Mermaid y is world z.
import { straight } from './cables.js';
import ELK from 'https://cdn.jsdelivr.net/npm/elkjs@0.12.2/lib/elk.bundled.js/+esm';

const U = 100, elk = new ELK(), DIR = { TB: 'DOWN', TD: 'DOWN', BT: 'UP', LR: 'RIGHT', RL: 'LEFT' }; // ELK works in U steps per world unit
/**
 * graph: the result of parse(). size: { tile, label(edge) => { width, height } | null, title(group) => { width, height } }
 * Returns { nodes, edges, groups, w, d } in world units, with the middle of the drawing at 0, 0:
 * node { ...node, x, z }, group { ...group, x0, z0, x1, z1, level }, edge { ...edge, path: [[x, z], ...], spot: { x, z, w, h } | null }.
 */
export async function layout(graph, size) {
  const pad = (t = 0) => `[top=${(.36 + (t && .14)) * U},left=${.36 * U},bottom=${(.36 + t) * U},right=${.36 * U}]`, box = new Map(), root = { id: '\u0000root', children: [], edges: [] };
  const opt = { 'elk.algorithm': 'layered', 'elk.direction': DIR[graph.direction] || 'RIGHT', 'elk.edgeRouting': 'ORTHOGONAL', 'elk.hierarchyHandling': 'INCLUDE_CHILDREN', 'elk.json.edgeCoords': 'ROOT', 'elk.json.shapeCoords': 'ROOT',
    'elk.spacing.nodeNode': .55 * U, 'elk.spacing.edgeNode': .6 * U, 'elk.spacing.edgeEdge': .32 * U, 'elk.spacing.edgeLabel': .07 * U, 'elk.spacing.nodeSelfLoop': .3 * U, 'elk.spacing.componentComponent': .9 * U,
    'elk.layered.spacing.nodeNodeBetweenLayers': .62 * U, 'elk.layered.spacing.edgeNodeBetweenLayers': .5 * U, 'elk.layered.spacing.edgeEdgeBetweenLayers': .26 * U,
    'elk.layered.cycleBreaking.strategy': 'BFS_NODE_ORDER', 'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX', 'elk.layered.thoroughness': 12, 'elk.aspectRatio': 1 };
  for (const g of graph.groups) { const t = size.title(g); box.set(g.id, { id: g.id, children: [], layoutOptions: { ...opt, 'elk.padding': pad(t.height), 'elk.nodeSize.constraints': 'MINIMUM_SIZE', 'elk.nodeSize.minimum': `(${(t.width + .6) * U},${1.7 * U})` } }); }
  for (const n of graph.nodes) box.set(n.id, { id: n.id, width: size.tile * U, height: size.tile * U });
  for (const x of [...graph.groups, ...graph.nodes]) { const up = box.get(x.parent ?? x.group); (up || root).children.push(box.get(x.id)); }
  // A group with nothing in it is a plain node for ELK.
  for (const g of graph.groups) { const b = box.get(g.id); if (!b.children.length) { const t = size.title(g); delete b.children; delete b.layoutOptions; b.width = (t.width + .8) * U; b.height = 1.5 * U; } }
  // An architecture edge that leaves on the left or at the top runs against the layout direction.
  const back = e => /[LT]/.test(e.fromSide || ''), drawn = graph.edges.filter(e => box.has(e.from) && box.has(e.to));
  root.edges = drawn.map((e, i) => { const s = size.label(e), ends = back(e) ? [e.to, e.from] : [e.from, e.to]; return { id: 'e' + i, sources: [ends[0]], targets: [ends[1]], labels: s ? [{ text: ' ', width: s.width * U, height: s.height * U, layoutOptions: { 'elk.edgeLabels.placement': 'CENTER' } }] : [] }; });
  const chain = !graph.groups.length && graph.nodes.length > 7; // a long chain without groups folds into rows
  // Keep the order of the text where ELK can: it refuses this option on nested groups.
  root.layoutOptions = { ...opt, 'elk.padding': pad(), 'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES', ...(chain ? { 'elk.hierarchyHandling': 'SEPARATE_CHILDREN', 'elk.layered.wrapping.strategy': 'MULTI_EDGE', 'elk.layered.wrapping.additionalEdgeSpacing': .3 * U } : {}) };
  const out = await elk.layout(root), W = out.width || U, D = out.height || U, X = v => (v - W / 2) / U, Z = v => (v - D / 2) / U, at = new Map(), level = new Map();
  const walk = (b, l) => { for (const c of b.children || []) { at.set(c.id, c); level.set(c.id, l); walk(c, l + 1); } }; walk(out, 1);
  return {
    w: W / U, d: D / U,
    nodes: graph.nodes.map(n => { const b = at.get(n.id); return { ...n, x: X(b.x + b.width / 2), z: Z(b.y + b.height / 2) }; }),
    groups: graph.groups.map(g => { const b = at.get(g.id); return { ...g, x0: X(b.x), z0: Z(b.y), x1: X(b.x + b.width), z1: Z(b.y + b.height), level: level.get(g.id) }; }),
    edges: drawn.map((e, i) => {
      const o = out.edges[i], s = o.sections?.[0], l = o.labels?.[0]; if (!s) return null;
      const p = [s.startPoint, ...(s.bendPoints || []), s.endPoint].map(q => [X(q.x), Z(q.y)]); if (back(e)) p.reverse();
      return { ...e, path: straight(p), spot: l ? { x: X(l.x), z: Z(l.y), w: l.width / U, h: l.height / U } : null };
    }).filter(Boolean),
  };
}
