// ── Blog data ────────────────────────────────────────────────────────────
// To add a new post: copy a POSTS entry, give it a unique `id`, fill in
// your content blocks, and set the topic / collection / date.
//
// Content block types:
//   { type: 'p',     text: '...' }           — paragraph
//   { type: 'h2',    text: '...' }           — subheading
//   { type: 'code',  text: '...' }           — code block (Courier New)
//   { type: 'quote', text: '...' }           — pull quote
//   { type: 'ul',    items: ['...', '...'] } — bullet list

export const TOPICS = [
  { id: 'all',      label: 'All',              color: '#c4b5fd' },
  { id: 'ml',       label: 'Machine Learning', color: '#f4a0b5' },
  { id: 'research', label: 'Research',         color: '#fde68a' },
  { id: 'dev',      label: 'Web Dev',          color: '#c4b5fd' },
  { id: 'agents',   label: 'Agentic AI',       color: '#E8A020' },
  { id: 'life',     label: 'Student Life',     color: '#7dd3fc' },
]

export const COLLECTIONS = [
  {
    id: 'research-lab',
    name: 'From the Lab',
    description: 'Notes and findings from my AI/ML research at CNALab and beyond.',
    color: '#f4a0b5',
    icon: '◈',
  },
  {
    id: 'building',
    name: 'Building Things',
    description: 'What I learned while building projects: decisions, trade-offs, and breakthroughs.',
    color: '#c4b5fd',
    icon: '◆',
  },
  {
    id: 'student-life',
    name: 'CS Student Life',
    description: 'The honest version of learning computer science as a junior in college.',
    color: '#fde68a',
    icon: '◉',
  },
]

// Add your posts here when ready to publish
export const POSTS = [
  {
    "id": "reviewlens-apis",
    "title": "ReviewLens Taught Me That an Endpoint Is an Agreement",
    "excerpt": "I went in reading about Redis and caching. I came out understanding endpoints, simple databases, and why a team needs one written-down source of truth.",
    "topic": "dev",
    "collection": "building",
    "date": "Dec 2026",
    "readTime": 7,
    "content": [
      {
        "type": "p",
        "text": "ReviewLens is a team project that pulls real Google Maps reviews and helps you make sense of them. When we started, I read up on Redis. Caching felt like what real systems do: put a fast layer in front of the slow one and everything gets quicker."
      },
      {
        "type": "p",
        "text": "We never added a cache. Looking back, that was the first lesson. Most of what I learned on this project wasn't about making things faster. It was about making things clear enough that a whole team could work on the same API without breaking each other."
      },
      {
        "type": "h2",
        "text": "Learning Redis, then not using it"
      },
      {
        "type": "p",
        "text": "Redis is an in-memory key-value store. You keep recently used data in memory so you don't hit the database every time. What I didn't appreciate until I read about it: the hard part of caching isn't storing things, it's knowing when they're stale. Every cache is a promise that the copy is still close enough to the truth."
      },
      {
        "type": "p",
        "text": "ReviewLens didn't have a speed problem a cache would solve. A user's reviews only change when a new collection run finishes, and Postgres handled our reads fine. Redis would have meant another service to run and another place for data to be wrong. Our engineering philosophy says it plainly:"
      },
      {
        "type": "quote",
        "text": "No unnecessary complexity, abstractions or dependencies."
      },
      {
        "type": "p",
        "text": "So what I took from Redis was when to reach for it, not how. I'd add a cache when a real read is measurably slow, not because it sounds like system design."
      },
      {
        "type": "h2",
        "text": "Don't make the request wait for the slow part"
      },
      {
        "type": "p",
        "text": "The design idea that clicked hardest was how we collect reviews. Fetching from the review source is slow and can fail, so the API never does it. When you start a collection, the API writes a run to the database as QUEUED and immediately returns 202 Accepted with the run's id. A separate worker picks up the oldest queued run, does the slow fetching, and records each stage as it goes."
      },
      {
        "type": "code",
        "text": "POST /api/v1/targets/{id}/ingestion-runs          → 202 + run id\nGET  /api/v1/targets/{id}/ingestion-runs/latest   → status and counts (polled)\nGET  /api/v1/targets/{id}/reviews                 → stored reviews"
      },
      {
        "type": "p",
        "text": "The frontend polls the latest run every few seconds. A slow or failing source never blocks a request, and the user sees an honest status instead of a spinner that might hang forever."
      },
      {
        "type": "h2",
        "text": "Let the database say no"
      },
      {
        "type": "p",
        "text": "Before this project I treated the database as storage and put every rule in Python. ReviewLens flipped that. A lot of our rules live in the schema itself, which turned out to be simpler, not more complicated:"
      },
      {
        "type": "ul",
        "items": [
          "Only one active run per target, enforced by a unique index. Starting a second one returns 409.",
          "A failed run must have an error code, and only a failed run can have one.",
          "A finished run can't claim success with zero reviews, so a failure is never recorded as a success.",
          "Deleting a target deletes its runs and reviews with it."
        ]
      },
      {
        "type": "p",
        "text": "When the database guarantees something, nobody on the team has to remember to check it. That was the simplicity I didn't expect: fewer places where a rule can be forgotten."
      },
      {
        "type": "h2",
        "text": "An endpoint is an agreement"
      },
      {
        "type": "p",
        "text": "The biggest thing I learned was about API endpoints in a team. On a solo project, an endpoint is whatever I decide it is today. With a team, the frontend, the backend, and the tests all depend on the same shape. Change one field quietly and someone else's screen breaks."
      },
      {
        "type": "p",
        "text": "Our answer was to make the contract a file. The backend generates an OpenAPI spec, and the frontend's types and hooks are generated from it. Nobody edits the generated files by hand, and CI fails if they're out of date. If you change a route, you regenerate and commit, and everyone sees the change in review."
      },
      {
        "type": "p",
        "text": "Every route also declares the errors it can return, and a contract test fails if one is missing. That made errors part of the agreement too, instead of a surprise."
      },
      {
        "type": "h2",
        "text": "Security lives in the query"
      },
      {
        "type": "p",
        "text": "I worked on authentication, and this is the pattern that stuck with me. The user id never comes from the request body. It only comes from the verified token. Then ownership is checked inside the SQL itself:"
      },
      {
        "type": "code",
        "text": "delete from public.analysis_targets\n where id = %s and owner_id = %s\nreturning id"
      },
      {
        "type": "p",
        "text": "If the target belongs to someone else, no row matches and the API returns 404, not 403. A 403 would confirm the target exists. A 404 tells you nothing, which is exactly the point."
      },
      {
        "type": "h2",
        "text": "What I'm taking with me"
      },
      {
        "type": "ul",
        "items": [
          "Learn the tool, then ask whether the problem actually needs it.",
          "Move slow work out of the request.",
          "Put rules where they can't be skipped, often the database.",
          "Treat endpoints as shared agreements: written down and checked by CI."
        ]
      },
      {
        "type": "p",
        "text": "None of this is flashy. But it's the first project where I understood why the boring decisions are the ones that let a team move."
      }
    ]
  },
  {
    id: 'mcp-and-me',
    title: 'MCP: The Missing Layer Between AI and Everything Else',
    excerpt: 'I kept building AI features that worked in isolation. Then I found MCP, and things got a lot more interesting.',
    topic: 'agents',
    collection: 'building',
    date: 'Oct 2026',
    readTime: 6,
    content: [
      {
        type: 'p',
        text: 'There is a pattern I kept running into while building agentic systems: you get the AI part working, then you spend twice as long plumbing it into the actual data it needs to be useful. At TCS I built an automated review system using AWS Bedrock. The agent itself was solid. But connecting it to the right documents, the right history, the right output format? That was the actual job. The AI was 30% of the work. The glue code was the other 70%.',
      },
      {
        type: 'h2',
        text: 'What MCP Actually Is',
      },
      {
        type: 'p',
        text: 'MCP stands for Model Context Protocol. Anthropic published it as an open standard in late 2024. The idea is simple: instead of every AI app writing its own custom integration for every data source or tool, you define a standard way for models to talk to external systems. Think of it like USB-C for AI. One protocol, any device.',
      },
      {
        type: 'p',
        text: 'An MCP server exposes resources (data the model can read), tools (actions it can take), and prompts (reusable templates). The model client connects to one or more MCP servers and the model can use everything they expose without any custom code in the middle.',
      },
      {
        type: 'quote',
        text: 'MCP is what happens when you realize that half of building agentic AI is just the API layer between the brain and the world.',
      },
      {
        type: 'h2',
        text: 'Why This Matters More Than It Sounds',
      },
      {
        type: 'p',
        text: 'The boring version: it is a standard. The interesting version: it changes how you think about building AI products. Right now most AI features are closed loops. The model knows what you put in the prompt and nothing else. MCP breaks that open. The model can pull live data, run code, write files, call APIs, and chain all of it together without you stitching together a new function for every capability.',
      },
      {
        type: 'ul',
        items: [
          'Resources expose structured data (files, databases, API responses) as readable context for the model',
          'Tools let the model execute side-effectful actions: write a file, run a query, send a request',
          'Prompts give you reusable, parameterized templates that can be injected into any conversation',
          'The server and client communicate over standard I/O or HTTP with Server-Sent Events',
        ],
      },
      {
        type: 'p',
        text: 'The part that clicked for me: you can write an MCP server once and plug it into any compatible client. Claude, Cursor, your own app. It is composable in a way that ad-hoc tool definitions are not.',
      },
      {
        type: 'h2',
        text: 'What I Am Building With It',
      },
      {
        type: 'p',
        text: 'I am using MCP to build out the backend for my travel planning agent, Atlas. The existing version uses LangChain to coordinate flight search and hotel negotiation agents. The problem is that each tool is tightly coupled to the agent code. If I want to swap the flight search provider or add a visa requirements checker, I have to touch the core agent logic.',
      },
      {
        type: 'p',
        text: 'The new version wraps each capability in an MCP server. One server for flights, one for hotels, one for itinerary generation. The orchestrator just connects to whichever servers it needs for a given query. Adding a new capability means writing a new server, not modifying existing code. The agent stays clean. The tools are plug-and-play.',
      },
      {
        type: 'code',
        text: `# Each capability becomes its own MCP server
mcp_servers:
  - name: flights
    command: python
    args: [servers/flights.py]
  - name: hotels
    command: python
    args: [servers/hotels.py]
  - name: itinerary
    command: python
    args: [servers/itinerary.py]

# The agent just connects and uses what it needs`,
      },
      {
        type: 'h2',
        text: 'The Shift in Mental Model',
      },
      {
        type: 'p',
        text: 'Before MCP I thought about AI apps as: model plus tools, all defined in one place. After MCP I think about them as: model plus a set of servers that each own a slice of the world. The model does not need to know how flights work. It just needs to know there is a server that handles flights and what that server exposes.',
      },
      {
        type: 'p',
        text: 'That separation matters a lot when you are building something real. You can test the flight server independently. You can version it. You can give a different team ownership of it. The AI layer stays thin and focused on reasoning. The capability layer scales horizontally.',
      },
      {
        type: 'h2',
        text: 'Getting Started Is Simpler Than It Looks',
      },
      {
        type: 'p',
        text: 'If you want to try it: Anthropic has an official MCP Python SDK. You define a server, decorate your functions with @mcp.tool() or @mcp.resource(), and run it. The Claude desktop app supports MCP natively so you can test your server without writing a client at all. That alone is worth it for rapid iteration.',
      },
      {
        type: 'p',
        text: 'The ecosystem is still early. Not every edge case is documented. But the core is solid and the adoption curve is steep. If you are building anything agentic in 2026, understanding MCP is not optional anymore. It is the infrastructure layer that makes serious agentic apps possible.',
      },
      {
        type: 'quote',
        text: 'The AI part is rarely the hard part. The hard part is connecting it to the rest of your system without making a mess. MCP exists so that problem has a clean answer.',
      },
    ],
  },
]
