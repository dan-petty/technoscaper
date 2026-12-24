// Which model stands for a node? The last telling word of the label wins ("Message queue" is a queue), then the
// Mermaid icon, then the Mermaid shape. A word such as "service" says little, so it counts only when nothing else does.
const words = {
  browser: 'browser|website|web ?(page|app|site|client)|spa|front ?end|ui|dom|page',
  phone: 'phone|mobile|ios|android|sms|handset',
  computer: 'computer|laptop|desktop|pc|workstation|terminal|cli|shell|console|client|code|editor|ide|scripts?|notebook',
  server: 'servers?|hosts?|vm|rack|machine|origin|back ?end|mainframe|cluster|nginx|apache|web server',
  gear: 'functions?|lambda|jobs?|tasks?|engine|build|compiler?|pipeline|transform|render(er|ing)?|parser?|process(ing)?|automation|runner',
  chip: 'cpu|gpu|tpu|chip|processor|compute|firmware|kernel|embedded|sensor',
  gate: 'gateway|proxy|ingress|egress|portal|entry|api gateway',
  balancer: 'load balancer|balancer|router|switch|hub|splitter|dispatcher|fan ?out|orchestrator|planner|scheduler',
  wall: 'firewall|waf|guards?|guard ?rails?|filter|shield|policy|security',
  lock: 'lock|tls|ssl|auth\\w*|encrypt\\w*|login|log in|sign ?in|oauth|sso|permissions?|identity',
  key: 'keys?|tokens?|secrets?|credentials?|vault|jwt|passwords?',
  document: 'documents?|docs?|files?|reports?|html|css|json|yaml|config\\w*|logs?|prompts?|templates?|readme|text|notes?|contract|invoice|pdf|http|response|answer|rules|spec|cookies?|certificates?',
  globe: 'internet|www|web|world|network|global|cdn|external|ip',
  model: 'models?|ai|llms?|gpt|claude|neural|ml|embeddings?|inference|brain',
  robot: 'agents?|sub ?agents?|assistant|(chat ?)?bots?|robots?',
  mast: 'radio|antennas?|wi ?fi|wireless|cell|masts?|towers?|base station|bluetooth|lora\\w*|[345]g|broadcast',
  satellite: 'satellites?|gps|gnss|orbit',
  lens: 'search|find|crawler|query|queries|inspect\\w*|scan(ner)?|explore',
  bank: 'banks?|treasury|acquirer|issuer',
  bucket: 'buckets?|s3|blobs?|object stor\\w*|storage|archive|backups?|images|assets|data lake',
  clock: 'clock|timers?|cron|time|delay|time ?out|wait|deadline|ttl|schedule',
  mail: 'e?-?mails?|messages?|notifications?|notify|inbox|newsletter|letters?|webhooks?|alerts?|request',
  queue: 'queues?|kafka|rabbitmq|sqs|streams?|topics?|bus|broker|buffer|events?|backlog',
  cache: 'cache|redis|memcached|valkey|memory|ram|sessions?|context',
  database: 'databases?|db|sql|\\w*sql|postgres|mongo\\w*|stores?|warehouse|index|tables?|ledger|records?',
  cloud: 'cloud|aws|azure|gcp|saas',
  signpost: 'dns|domains?|resolver|name ?servers?|directory|routes?|routing|registry|lookup|look ?up|registrar',
  plug: 'tcp|udp|quic|sockets?|connect\\w*|connection|plug\\w*|port|link|cable|ethernet|adapter|connector|integration|mcp',
  gauge: 'metrics?|monitor\\w*|gauge|dashboards?|analytics|grafana|prometheus|telemetry|measure\\w*|health|scores?|evals?|tests?|checks?|stats|counter',
  wrench: 'tools?|wrench|repair|fix|maintenance|settings|admin tools|toolbox',
  flag: 'flag|start|end|stop|finish(ed)?|done|goal|begin|ready|success|fail(ed|ure)?|error|exit|quit',
  card: 'pay(ment)?s?|cards?|checkout|billing|stripe|purchase',
  crate: 'orders?|parcels?|ship(ping|ment)|delivery|packages?|crate|box|container|items?|products?|inventory|stock|artifact|cart|basket',
};
const people = 'users?|customers?|persons?|people|admins?|developers?|operators?|visitors?|shoppers?|buyers?|humans?|you|teams?|owner|student|teacher|engineer';
const plain = { chip: 'services?|workers?|apis?|apps?|applications?|micro ?services?|modules?|components?|controllers?|programs?', gear: 'systems?|steps?|actions?|run', plug: 'handshake|session' };
const rx = s => new RegExp(`(?<![a-z0-9])(?:${s})(?![a-z0-9])`, 'g'), rules = Object.entries(words).map(([k, v]) => [k, rx(v)]), person = rx(people), weak = Object.entries(plain).map(([k, v]) => [k, rx(v)]);
const shapes = { cyl: 'database', 'lin-cyl': 'database', datastore: 'database', 'bow-rect': 'database', 'h-cyl': 'queue', diam: 'decision', hex: 'gear', doc: 'document', docs: 'document', 'lin-doc': 'document', 'tag-doc': 'document', 'notch-rect': 'card', cloud: 'cloud', delay: 'clock', hourglass: 'clock', circ: 'flag', stadium: 'flag', 'sm-circ': 'flag', 'fr-circ': 'flag', 'dbl-circ': 'flag', 'f-circ': 'junction', junction: 'junction', fork: 'junction', brace: 'document', bolt: 'plug', folder: 'bucket', 'win-pane': 'cache', 'curv-trap': 'computer', 'sl-rect': 'computer', 'trap-t': 'wrench', flag: 'document', 'fr-rect': 'gear', 'st-rect': 'gear' };
const keep = new Set(['diam', 'f-circ', 'junction', 'fork', 'cloud']); // these shapes have one meaning
const last = (list, text) => { let best = null, end = -1; for (const [k, r] of list) for (const m of text.matchAll(r)) { const e = m.index + m[0].length; if (e > end || (e === end && m[0].length > best.n)) { end = e; best = { k, n: m[0].length }; } } return best && { kind: best.k, end }; };

export function choose({ id = '', label = '', shape, icon }) {
  if (keep.has(shape)) return shapes[shape];
  const read = s => {
    const text = s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/[_\-./]+/g, ' ').trim(); if (!text) return null;
    const a = last(rules, text), b = last(weak, text), p = last([['user', person]], text);
    if (p && p.end === text.length) return 'user'; if (a) return a.kind; if (b) return b.kind; return p && 'user';
  };
  return read(label) || (icon && read(icon.replace(/^.*:(fa-)?/, ''))) || shapes[shape] || read(id) || 'crate';
}
