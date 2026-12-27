// Reads Mermaid flowchart or architecture-beta text into a plain graph. It draws nothing.
//
//   const { nodes, edges, groups } = await parse('flowchart LR\n a[Web] --> b[(Data)]');
//
//   type       'flowchart' or 'architecture'
//   title      text, or ''
//   direction  'TB', 'BT', 'LR' or 'RL'; null for architecture, where each edge names its sides
//   nodes      { id, label, shape, icon, group, dashed }  group: a group id, or null; dashed: its border is dashed
//   edges      { from, to, label, line, fromEnd, toEnd, fromSide, toSide }
//              from and to can name a group, not only a node
//   groups     { id, label, icon, parent }                parent: a group id, or null
//
//   shape      a short name of https://mermaid.js.org/syntax/flowchart.html (rect, cyl, diam, cloud),
//              or 'service' and 'junction' for architecture
//   line       'normal', 'dotted', 'thick' or 'invisible' (invisible: use for layout, do not draw)
//   fromEnd    'none', 'point', 'circle' or 'cross'; toEnd has the same values
//   fromSide   'L', 'R', 'T' or 'B' for architecture, else null; toSide has the same values
//
// Text that Mermaid cannot read rejects with the error of Mermaid. Its default limit is 500 edges.
//
// Mermaid 13 replaces the internal call in parse() with the public `mermaid.prepare(text)`: its
// `parse.model` has the same field names, and it needs no browser and no queue.
// Version 13 leaves script and style elements in a label: plain() must then remove them.

// Mermaid 13 is a new program without mermaidAPI, which gives us the boxes and lines of a text. src/graph/version.test.mjs holds the version at 12.
const MERMAID = 'https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs';

let loading;
let queue = Promise.resolve();

export async function parse(text) {
  loading ??= import(MERMAID).then(({ default: mermaid }) => {
    mermaid.initialize({ startOnLoad: false });
    return mermaid;
  });
  loading.catch(() => (loading = undefined)); // a failed download can be tried again
  const mermaid = await loading;

  // Mermaid 12 keeps the open diagram in a shared variable: two parses at once mix their data.
  const diagram = queue.then(() => mermaid.mermaidAPI.getDiagramFromText(text));
  queue = diagram.catch(() => {});
  const { type, db } = await diagram;

  if (type.startsWith('flowchart')) return fromFlowchart(readFlowchart(db), frontMatterTitle(text));
  if (type === 'architecture') return fromArchitecture(readArchitecture(db), frontMatterTitle(text));
  throw new Error(`Cannot draw a "${type}" diagram. Use flowchart or architecture-beta.`);
}

const readFlowchart = (db) => ({
  direction: db.getDirection(),
  vertices: [...db.getVertices().values()],
  classes: db.getClasses(),
  edges: db.getEdges(),
  subgraphs: db.getSubGraphs(),
});

const readArchitecture = (db) => ({
  title: db.getDiagramTitle(),
  groups: db.getGroups(),
  services: db.getServices(),
  junctions: db.getJunctions(),
  edges: db.getEdges(),
});

function fromFlowchart({ direction, vertices, classes, edges, subgraphs }, title) {
  const looks = (v) => [...(v.styles ?? []), ...(v.classes ?? []).flatMap((c) => classes?.get(c)?.styles ?? [])];
  const groupIds = new Set(subgraphs.map((s) => s.id));
  const parent = parents(subgraphs);
  return {
    type: 'flowchart',
    title,
    direction: direction === 'TD' ? 'TB' : direction,
    // An edge to a subgraph also makes a vertex with the id of the subgraph.
    nodes: vertices
      .filter((v) => !groupIds.has(v.id))
      .map((v) => {
        const [icon, label] = splitIcon(plain(v.text ?? v.id, v.labelType));
        return {
          id: v.id,
          label,
          shape: SHORT_NAME.get(v.type ?? 'square') ?? v.type,
          icon: v.icon ?? icon,
          group: parent.get(v.id) ?? null,
          dashed: looks(v).some((s) => /^\s*stroke-dasharray\s*:\s*[1-9]/.test(s)),
        };
      }),
    edges: edges.map((e) => {
      const both = e.type?.startsWith('double_');
      const end = e.type?.replace('double_', '').replace('arrow_', '') ?? 'point';
      return {
        from: e.start,
        to: e.end,
        label: plain(e.text, e.labelType),
        line: e.stroke ?? 'normal',
        fromEnd: both ? end : 'none',
        toEnd: end === 'open' ? 'none' : end,
        fromSide: null,
        toSide: null,
      };
    }),
    groups: subgraphs.map((s) => ({
      id: s.id,
      label: plain(s.title, s.labelType),
      icon: null,
      parent: parent.get(s.id) ?? null,
    })),
  };
}

function fromArchitecture({ title, groups, services, junctions, edges }, frontTitle) {
  const holder = new Map([...services, ...junctions].map((n) => [n.id, n.in]));
  // `db{group}:R` starts at the border of the group that holds db.
  const end = (id, atGroup) => (atGroup && holder.get(id)) || id;
  return {
    type: 'architecture',
    title: plain(title) || frontTitle, // the title line of the diagram wins over the front matter
    direction: null,
    nodes: [
      ...services.map((s) => ({
        id: s.id,
        label: plain(s.title ?? s.iconText ?? s.id),
        shape: 'service',
        icon: s.icon ?? null,
        group: s.in ?? null,
      })),
      ...junctions.map((j) => ({ id: j.id, label: '', shape: 'junction', icon: null, group: j.in ?? null })),
    ],
    edges: edges.map((e) => ({
      from: end(e.lhsId, e.lhsGroup),
      to: end(e.rhsId, e.rhsGroup),
      label: plain(e.title),
      line: 'normal',
      fromEnd: e.lhsInto ? 'point' : 'none',
      toEnd: e.rhsInto ? 'point' : 'none',
      fromSide: e.lhsDir,
      toSide: e.rhsDir,
    })),
    groups: groups.map((g) => ({
      id: g.id,
      label: plain(g.title ?? g.id),
      icon: g.icon ?? null,
      parent: g.in ?? null,
    })),
  };
}

// Child id to subgraph id. A subgraph that lists itself or its own ancestor gets no parent there.
function parents(subgraphs) {
  const parent = new Map();
  const isInside = (id, child) => {
    for (; id !== undefined; id = parent.get(id)) if (id === child) return true;
    return false;
  };
  for (const s of subgraphs) {
    for (const child of s.nodes) {
      if (!parent.has(child) && !isInside(s.id, child)) parent.set(child, s.id);
    }
  }
  return parent;
}

// Label HTML, entities and markdown marks to plain text. DOMParser runs no script and loads nothing.
function plain(html = '', type = 'text') {
  const marked = (html ?? '')
    .replace(/ﬂ°°/g, '&#') // Mermaid 12 stores `#quot;` and `#35;` in this form
    .replace(/ﬂ°/g, '&')
    .replace(/¶ß/g, ';')
    .replace(/<br\s*\/?>|\\n/gi, '\n');
  const text = new DOMParser().parseFromString(`<body>${marked}`, 'text/html').body.textContent;
  return (type === 'markdown' ? withoutMarks(text) : text).trim();
}

// An underscore inside a word is not a mark: `my_long_name` stays as it is.
const withoutMarks = (text) =>
  text
    .replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '$1')
    .replace(/\*(\S(?:.*?\S)?)\*/g, '$1')
    .replace(/(?<!\w)(__?)(\S(?:.*?\S)?)\1(?!\w)/g, '$2');

// `fa:fa-server Web` to ['fa:fa-server', 'Web'].
function splitIcon(label) {
  const icon = label.match(/\bfa[bklrs]?:fa-[\w-]+/)?.[0] ?? null;
  return [icon, icon ? label.replace(icon, '').replace(/ {2,}/g, ' ').trim() : label];
}

// Mermaid 12 drops the title of the front matter when it only parses.
function frontMatterTitle(text) {
  const head = text.match(/^\s*---[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*---/)?.[1] ?? '';
  const title = head.match(/^title:[ \t]*(.*?)[ \t]*$/m)?.[1] ?? '';
  const quoted = title.match(/^(["'])(.*?)\1(?:\s+#.*)?$/);
  return quoted ? quoted[2] : title.replace(/\s+#.*$/, '');
}

// Short name, then the bracket type and the aliases that Mermaid 12.4.1 accepts for it.
const SHAPES = `
rect square proc process rectangle
rounded round event
stadium terminal pill
fr-rect subroutine subprocess subproc framed-rectangle
cyl cylinder db database
datastore data-store
folder directory
circle circ
diam diamond decision question
hex hexagon prepare
lean-r lean_right lean-right in-out
lean-l lean_left lean-left out-in
trap-b trapezoid priority trapezoid-bottom
trap-t inv_trapezoid manual trapezoid-top inv-trapezoid
dbl-circ doublecircle double-circle
notch-rect card notched-rectangle
lin-rect lined-rectangle lined-process lin-proc shaded-process
sm-circ start small-circle
fr-circ stop framed-circle
fork join
hourglass collate
brace comment brace-l
bolt com-link lightning-bolt
doc document
delay half-rounded-rectangle
h-cyl das horizontal-cylinder
lin-cyl disk lined-cylinder
curv-trap curved-trapezoid display
div-rect div-proc divided-rectangle divided-process
tri extract triangle
win-pane internal-storage window-pane
f-circ junction filled-circle
notch-pent loop-limit notched-pentagon
flip-tri manual-file flipped-triangle
sl-rect manual-input sloped-rectangle
docs documents st-doc stacked-document
st-rect procs processes stacked-rectangle
bow-rect stored-data bow-tie-rectangle
cross-circ summary crossed-circle
tag-doc tagged-document
tag-rect tagged-rectangle tag-proc tagged-process
flag paper-tape
lin-doc lined-document`;

const SHORT_NAME = new Map(
  SHAPES.trim()
    .split('\n')
    .map((line) => line.split(' '))
    .flatMap(([short, ...names]) => names.map((name) => [name, short])),
);
