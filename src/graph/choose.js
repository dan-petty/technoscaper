// Which model stands for a node? The last telling word of the label wins ("Message queue" is a queue), then the
// Mermaid icon, then the Mermaid shape. A word such as "service" says little, so it counts only when nothing else does.
const words = {
  browser: 'browser|websites?|web ?(page|app|client)s?|spa|front ?end|ui|dom|page',
  phone: 'phone|mobile|ios|android|sms|handset',
  computer: 'computer|laptop|desktop|pc|workstation|console|client|editor|ide|notebook',
  terminal: 'terminal|cli|shell|kubectl|command line',
  server: 'servers?|hosts?|vms?|machine|origin|back ?end|mainframe|nginx|apache|web server|nodes?',
  rack: 'racks?|cluster', datahall: 'data ?cent(er|re)s?|availability zones?', building: 'office|headquarters|campus',
  gear: 'jobs?|tasks?|engine|build|compiler?|pipeline|transform|render(er|ing)?|parser?|process(ing)?|automation|runner|ci',
  function: 'functions?|lambdas?|serverless',
  chip: 'cpus?|gpus?|tpus?|chips?|processor|compute|firmware|kernel|embedded|sensor',
  api: 'apis?|rest|graphql|grpc|endpoints?',
  gateway: 'gateways?|proxy|proxies|ingress|egress|portal|entry|api gateway',
  balancer: 'load balancers?|balancers?', switch: 'switch(es)?', router: 'routers?|routes?|routing', hub: 'hub|transit',
  fanout: 'splitter|dispatcher|fan ?out|topics?|pub ?sub|orchestrator|planner|broadcast',
  loop: 'git ?ops|argo ?cd|flux|sync\\w*|reconcil\\w*|control loop|feedback|retry|retries|loop',
  scheduler: 'kube ?scheduler', apiserver: 'kube ?api ?server|kubernetes api( server)?', etcd: 'etcd', kubelet: 'kubelet',
  pod: 'pods?', pods: 'replica ?sets?|stateful ?sets?|daemon ?sets?|replicas?', container: 'containers?|docker|podman|sidecar', layers: '(container )?images? registry|container images?|image registry|artifacts?',
  scale: 'auto ?scal\\w*|scal(er|ing)|hpa',
  wall: 'firewall|waf|network polic(y|ies)', shield: 'guards?|guard ?rails?|shield|policy|policies|security|admission', funnel: 'filters?|etl|clean(ing|er|up)?|dedup\\w*|collector',
  lock: 'lock|tls|ssl|auth\\w*|encrypt\\w*|login|log in|sign ?in|oauth|sso|permissions?|identity|vpn',
  key: 'keys?|tokens?|secrets?|credentials?|jwt|passwords?', safe: 'vault|secret (store|manager)|kms|hsm',
  certificate: 'certificates?|signatures?|signing',
  document: 'documents?|docs?|files?|reports?|html|css|json|yaml|manifests?|config\\w*|logs?|prompts?|templates?|readme|text|notes?|contract|invoice|pdf|http|response|answer|rules|spec|cookies?',
  code: 'code|scripts?|source|sdk', branch: 'git|repos?|repositor(y|ies)|code repository|pull requests?|github|gitlab|gitea',
  globe: 'internet|www|web|world|network|global|cdn|external|ip',
  model: 'models?|ai|llms?|gpt|claude|neural|ml|embeddings?|inference|brain',
  robot: 'agents?|sub ?agents?|assistant|bots?|robots?', chat: 'chat ?bots?|chat|conversation|slack|comments?',
  mast: 'radio|antennas?|wi ?fi|wireless|cell|masts?|towers?|base station|bluetooth|lora\\w*|[345]g',
  satellite: 'satellites?|gps|gnss|orbit', drone: 'drones?|uavs?|quadcopters?', plane: '(air)?planes?|aircraft|airliners?', battery: 'batter(y|ies)|ups', telescope: 'telescopes?', cable: '(sea|submarine|undersea) cables?', fire: 'fires?', ship: 'ships?|vessels?|boats?|submarines?',
  lens: 'search|find|crawler|query|queries|inspect\\w*|scan(ner)?|explore',
  hospital: 'hospitals?|clinics?|doctors?', megaphone: 'ads?|adverts?|advertis(ing|ement|ements|er|ers)|marketing|campaigns?',
  bank: 'banks?|treasury|acquirer|issuer',
  bucket: 'buckets?|s3|blobs?|object stor\\w*|storage|archive|backups?|images|assets|data lake', volume: 'volumes?|pvs?', claim: 'pvcs?|(persistent ?)?volume ?claims?', drive: 'disks?|drives?|ssd|hdd',
  clock: 'clock|timers?|cron|time|delay|time ?out|wait|deadline|ttl|schedulers?|schedule',
  mail: 'e?-?mails?|messages?|inbox|newsletter|letters?|webhooks?|request', bell: 'notifications?|notify|alerts?|alarms?|pager',
  queue: 'queues?|kafka|rabbitmq|sqs|streams?|bus|broker|buffer|events?|backlog',
  cache: 'cache|redis|memcached|valkey|memory|ram|sessions?|context',
  database: 'databases?|db|sql|\\w*sql|postgres|mongo\\w*|stores?|warehouse|index|ledger|records?', table: 'tables?|spreadsheets?|data ?sets?',
  cloud: 'cloud|aws|azure|gcp|saas',
  dns: 'dns|domains?|resolver|name ?servers?|registrar', catalog: 'directory|registry|lookup|look ?up|catalog(ue)?s?|list',
  plug: 'tcp|udp|quic|sockets?|connect\\w*|connection|port|cable|ethernet|adapter|connector|integration|mcp', link: 'links?|bindings?|relations?', puzzle: 'plug ?-?ins?|extensions?|add ?-?ons?',
  gauge: 'metrics?|monitor\\w*|gauge|prometheus|telemetry|measure\\w*|health|scores?|evals?|checks?|stats|counter', chart: 'charts?|dashboards?|analytics|grafana',
  flask: 'tests?|experiments?|sandbox|staging|lab',
  wrench: 'tools?|wrench|repair|fix|maintenance|settings|admin tools|toolbox',
  flag: 'flag|start|end|stop|finish(ed)?|done|goal|begin|ready|success|exit|quit', warning: 'fail(ed|ure)?|errors?|dead letters?|rejected|incident|warning', pause: 'paused?|standby', off: 'switched off|shut ?down|power off',
  card: 'pay(ment)?s?|cards?|checkout|billing|stripe|purchase', badge: '(rfid|key|chip|smart|access|id) ?cards?|rfid|badges?',
  parcel: 'orders?|parcels?|ship(ping|ment)|delivery|packages?|box|items?|products?|inventory|stock', cart: 'cart|basket', store: 'shops?|storefront|market ?place', truck: 'courier|carrier|trucks?|logistics',
  camera: 'snapshots?|cameras?|photos?|pictures?',
};
const people = 'users?|customers?|persons?|people|admins?|developers?|operators?|visitors?|shoppers?|buyers?|humans?|you|teams?|staff|owner|student|teacher|engineers?';
const many = /(s|people|staff|team)$/; // a word for a group ends like this
const plain = { module: 'services?|workers?|apps?|applications?|micro ?services?|modules?|components?|programs?', loop: 'controllers?', gear: 'systems?|steps?|actions?|run', plug: 'handshake|session' };
const rx = s => new RegExp(`(?<![a-z0-9])(?:${s})(?![a-z0-9])`, 'g'), rules = Object.entries(words).map(([k, v]) => [k, rx(v)]), person = rx(people), weak = Object.entries(plain).map(([k, v]) => [k, rx(v)]);
const shapes = { cyl: 'database', 'lin-cyl': 'database', datastore: 'database', 'bow-rect': 'database', 'h-cyl': 'queue', diam: 'decision', hex: 'gear', doc: 'document', docs: 'document', 'lin-doc': 'document', 'tag-doc': 'document', 'notch-rect': 'card', cloud: 'cloud', delay: 'clock', hourglass: 'clock', circ: 'flag', stadium: 'flag', 'sm-circ': 'flag', 'fr-circ': 'flag', 'dbl-circ': 'flag', 'f-circ': 'junction', junction: 'junction', fork: 'junction', brace: 'document', bolt: 'plug', folder: 'bucket', 'win-pane': 'table', 'curv-trap': 'computer', 'sl-rect': 'computer', 'trap-t': 'wrench', flag: 'document', 'fr-rect': 'module', 'st-rect': 'gear' };
/** Every kind of model that this file can give. */
export const kinds = new Set([...Object.keys(words), ...Object.keys(plain), ...Object.values(shapes), 'user', 'users']);
const keep = new Set(['diam', 'f-circ', 'junction', 'fork', 'cloud']); // these shapes have one meaning
const last = (list, text) => { let best = null, end = -1; for (const [k, r] of list) for (const m of text.matchAll(r)) { const e = m.index + m[0].length; if (e > end || (e === end && m[0].length > best.n)) { end = e; best = { k, n: m[0].length }; } } return best && { kind: best.k, end }; };

export function choose({ id = '', label = '', shape, icon }) {
  if (keep.has(shape)) return shapes[shape];
  const read = s => {
    const text = s.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().replace(/[_\-./]+/g, ' ').trim(); if (!text) return null;
    const a = last(rules, text), b = last(weak, text), p = last([['user', person]], text);
    const who = many.test(text.slice(0, p?.end)) ? 'users' : 'user'; if (p && p.end === text.length) return who; if (a) return a.kind; if (b) return b.kind; return p && who;
  };
  return read(label) || (icon && read(icon.replace(/^.*:(fa-)?/, ''))) || shapes[shape] || read(id) || 'module';
}
