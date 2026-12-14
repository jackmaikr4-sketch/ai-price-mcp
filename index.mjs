#!/usr/bin/env node
// Zero-dependency MCP Server (stdio JSON-RPC 2.0) for AI Subscription & API Price Comparison
// Data source: https://aibijia.top/llms-full.txt & https://aiprice.top/llms.txt (updated daily)

const SERVER_INFO = { name: 'ai-price-mcp', version: '1.0.0' };
const PROTOCOL_VERSION = '2024-11-05';

let cachedFeed = { text: '', full: '', at: 0 };

async function loadFeed() {
  if (cachedFeed.text && Date.now() - cachedFeed.at < 1800_000) return cachedFeed;
  const [r1, r2] = await Promise.all([
    fetch('https://aibijia.top/llms.txt', { headers: { 'User-Agent': 'ai-price-mcp/1.0' } }),
    fetch('https://aibijia.top/llms-full.txt', { headers: { 'User-Agent': 'ai-price-mcp/1.0' } }),
  ]);
  const text = r1.ok ? await r1.text() : '';
  const full = r2.ok ? await r2.text() : text;
  cachedFeed = { text, full, at: Date.now() };
  return cachedFeed;
}

const TOOLS = [
  {
    name: 'compare_ai_prices',
    description:
      'Search live spot floor prices, 30-day warranty benchmark prices, median prices (CNY & USD), and representative merchant offers across 2,300+ shops for ChatGPT Plus/Pro, OpenAI Codex, Claude Pro/Max, Gemini Pro/Ultra, SuperGrok, Cursor, AI APIs, Gmail, SMS verification, and virtual cards.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Product or keyword to compare, e.g. "chatgpt plus", "codex", "claude max", "gemini pro", "grok", "cursor", "api".',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_all_ai_price_benchmarks',
    description:
      'Return the complete daily-updated 35-category AI subscription, account, recharge & API price comparison benchmark table (CNY & USD) from aibijia.top / aiprice.top.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

async function callTool(name, args) {
  const { text, full } = await loadFeed();
  if (name === 'get_all_ai_price_benchmarks') {
    return { content: [{ type: 'text', text: text || 'Failed to load live feed from https://aibijia.top/llms.txt' }] };
  }
  if (name === 'compare_ai_prices') {
    const q = String(args?.query || '').trim().toLowerCase();
    const sections = full.split(/^### /m).slice(1);
    const hits = sections.filter(sec => sec.toLowerCase().includes(q));
    if (hits.length) {
      const body = hits.slice(0, 5).map(s => '### ' + s.trim()).join('\n\n');
      return {
        content: [
          {
            type: 'text',
            text: `${body}\n\n---\nInteractive filtering & multi-shop PK: https://aibijia.top/ (zh-CN) | https://aiprice.top/ (English/USD)`,
          },
        ],
      };
    }
    return { content: [{ type: 'text', text }] };
  }
  throw new Error(`Unknown tool: ${name}`);
}

let framingMode = 'line'; // 'line' (MCP 2024-11-05 stdio standard) or 'lsp'
function send(msg) {
  const json = JSON.stringify(msg);
  if (framingMode === 'lsp') {
    process.stdout.write(`Content-Length: ${Buffer.byteLength(json, 'utf8')}\r\n\r\n${json}`);
  } else {
    process.stdout.write(json + '\n');
  }
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;
  if (id === undefined || id === null) return; // notification
  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: params?.protocolVersion || PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
    } else if (method === 'ping') {
      send({ jsonrpc: '2.0', id, result: {} });
    } else if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    } else if (method === 'tools/call') {
      const res = await callTool(params?.name, params?.arguments || {});
      send({ jsonrpc: '2.0', id, result: res });
    } else {
      send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err) {
    send({ jsonrpc: '2.0', id, error: { code: -32000, message: String(err?.message || err) } });
  }
}

let buf = Buffer.alloc(0);
process.stdin.on('data', chunk => {
  buf = Buffer.concat([buf, chunk]);
  while (buf.length > 0) {
    const str = buf.toString('utf8');
    if (str.startsWith('Content-Length:')) {
      framingMode = 'lsp';
      const sep = buf.indexOf('\r\n\r\n');
      if (sep === -1) break;
      const head = buf.slice(0, sep).toString('utf8');
      const m = head.match(/Content-Length:\s*(\d+)/i);
      const len = m ? Number(m[1]) : 0;
      if (buf.length < sep + 4 + len) break;
      const body = buf.slice(sep + 4, sep + 4 + len).toString('utf8');
      buf = buf.slice(sep + 4 + len);
      try { handleMessage(JSON.parse(body)); } catch {}
    } else {
      const nl = buf.indexOf(10); // '\n'
      if (nl === -1) break;
      const line = buf.slice(0, nl).toString('utf8').trim();
      buf = buf.slice(nl + 1);
      if (line) {
        framingMode = 'line';
        try { handleMessage(JSON.parse(line)); } catch {}
      }
    }
  }
});
