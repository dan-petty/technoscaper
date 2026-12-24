// The examples of the diagram scene.
export const samples = [
  { id: 'shop', name: 'A web shop', text: `flowchart LR
  web[Browser] & app[Phone app] --> gate
  web -->|pictures| cdn[CDN]
  subgraph net [Private network]
    gate[API gateway]
    subgraph services [Services]
      catalog[Catalog service]
      orders[Order service]
      pay[Payments]
    end
    subgraph data [Data]
      cache[(Cache)] -.->|miss| db[(Database)]
      queue[Order queue]
    end
    gate --> catalog & orders
    orders --> pay
    catalog --> cache
    orders --> db
    orders --> queue
  end
  queue --> mail[E-mail sender]
  pay --> bank[Bank]` },
  { id: 'web', name: 'What happens when you open a web page', text: `flowchart LR
  you[You] -->|address| tab[Browser]
  subgraph dns [1 DNS - find the server]
    resolver[Resolver] --> names[Name server]
  end
  subgraph tcp [2 TCP - open a connection]
    syn[SYN message] --> synack[SYN-ACK message] --> ack[ACK message]
  end
  subgraph tls [3 TLS - make it private]
    keys[Shared key] --> cert[Server certificate] --> safe[Encrypted]
  end
  subgraph http [4 HTTP - ask and answer]
    ask[Request] --> server[Web server] --> page[HTML page]
  end
  tab --> resolver & syn & keys & ask` },
  { id: 'agent', name: 'A small AI agent', text: `flowchart TB
  user[User] -->|goal| guard[Guardrails]
  guard --> agent
  subgraph loop [Agent loop]
    agent[Agent] <-->|prompt, reply| llm[Language model]
    agent --> done{Done?}
    done -->|no| agent
  end
  subgraph tools [Tools]
    search[Web search]
    code[Run code]
    notes[(Memory)]
  end
  agent --> search & code & notes
  done -->|yes| answer[Answer]` },
];
