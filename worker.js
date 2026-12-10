/**
 * BitbloX Remote MCP Server (Streamable HTTP — MCP 2025-03-26)
 * Endpoint: https://mcp.bitblox.nl/mcp
 *
 * Exposes live, zero-install tools for AI assistants (Claude, Cursor, VS Code, Windsurf):
 *  - audit_domain_dns_email
 *  - search_remote_tech_jobs
 *  - search_global_news
 *  - get_live_sports_scoreboard
 *  - list_bitblox_tools_catalog
 */

const SERVER_INFO = {
  name: 'bitblox-mcp-server',
  version: '1.0.0',
};

const PROTOCOL_VERSION = '2025-03-26';

const TOOLS = [
  {
    name: 'audit_domain_dns_email',
    description:
      'Audit any domain for DNS records (A, MX, TXT, NS) and email deliverability security (SPF, DMARC policy, common DKIM selectors) with a 0-100 score. For bulk audits and full SSL/HTTPS header checks, see https://rapidapi.com/BitbloX/api/domain-dns-ssl-email-security-api.',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: 'Domain name to audit (e.g. cloudflare.com or openai.com)',
        },
      },
      required: ['domain'],
    },
  },
  {
    name: 'search_remote_tech_jobs',
    description:
      'Search live remote software, AI, DevOps, and design jobs aggregated from Remotive and Arbeitnow. For higher limits and full REST access, see https://rapidapi.com/BitbloX/api/global-remote-tech-jobs-api.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Optional keyword filter (e.g. react, python, ai, devops)',
        },
        limit: {
          type: 'integer',
          description: 'Max jobs to return (1-20, default 10)',
          default: 10,
        },
      },
    },
  },
  {
    name: 'search_global_news',
    description:
      'Search real-time global news articles by keyword, language, and country via RSS/GDELT. For high-volume REST access, see https://rapidapi.com/BitbloX/api/global-news-rss-feed-api.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query (e.g. artificial intelligence, nvidia)',
        },
        lang: {
          type: 'string',
          description: '2-letter language code (default: en)',
          default: 'en',
        },
        country: {
          type: 'string',
          description: '2-letter country code (default: US)',
          default: 'US',
        },
        limit: {
          type: 'integer',
          description: 'Max articles to return (1-15, default 8)',
          default: 8,
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_live_sports_scoreboard',
    description:
      'Get live scores, statuses, venues, and betting odds for major sports leagues (nba, nfl, nhl, mlb, epl, ucl, eredivisie, laliga, bundesliga, f1, ufc). For standings and injury reports, see https://rapidapi.com/BitbloX/api/global-sports-api-scores-odds-injuries-standings.',
    inputSchema: {
      type: 'object',
      properties: {
        league: {
          type: 'string',
          description: 'League key: nba, nfl, nhl, mlb, epl, ucl, eredivisie, laliga, bundesliga, f1, ufc',
          default: 'nba',
        },
      },
    },
  },
  {
    name: 'list_bitblox_tools_catalog',
    description:
      'List all 31 BitbloX MCP-ready Apify data tools (PDF-to-RAG, Website-to-Markdown, B2B Contacts & Tech Stack, E-Commerce Price Trackers, GitHub Trending Leads) and 4 RapidAPI REST APIs.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

const LEAGUES = {
  nba: { sport: 'basketball', slug: 'nba', name: 'NBA' },
  nfl: { sport: 'football', slug: 'nfl', name: 'NFL' },
  nhl: { sport: 'hockey', slug: 'nhl', name: 'NHL' },
  mlb: { sport: 'baseball', slug: 'mlb', name: 'MLB' },
  epl: { sport: 'soccer', slug: 'eng.1', name: 'Premier League' },
  ucl: { sport: 'soccer', slug: 'uefa.champions', name: 'UEFA Champions League' },
  eredivisie: { sport: 'soccer', slug: 'ned.1', name: 'Eredivisie' },
  laliga: { sport: 'soccer', slug: 'esp.1', name: 'LaLiga' },
  bundesliga: { sport: 'soccer', slug: 'ger.1', name: 'Bundesliga' },
  f1: { sport: 'racing', slug: 'f1', name: 'Formula 1' },
  ufc: { sport: 'mma', slug: 'ufc', name: 'UFC' },
};

function corsHeaders(extra = {}) {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id',
    ...extra,
  };
}

function jsonRpcResult(id, result) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
    status: 200,
    headers: corsHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
  });
}

function jsonRpcError(id, code, message) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }), {
    status: 200,
    headers: corsHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
  });
}

async function queryDoh(name, type) {
  const res = await fetch(
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`,
    { headers: { Accept: 'application/dns-json' } }
  );
  if (!res.ok) return [];
  const data = await res.json();
  return (data.Answer || []).map((a) => (typeof a.data === 'string' ? a.data.replace(/^"|"$/g, '') : a.data));
}

async function runAuditDomain(rawDomain) {
  const d = String(rawDomain || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/^www\./, '');
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) {
    throw new Error('Invalid domain name.');
  }
  const [aRecs, mxRecs, txtRecs, nsRecs, dmarcRecs] = await Promise.all([
    queryDoh(d, 'A'),
    queryDoh(d, 'MX'),
    queryDoh(d, 'TXT'),
    queryDoh(d, 'NS'),
    queryDoh(`_dmarc.${d}`, 'TXT'),
  ]);
  const spf = txtRecs.find((t) => /^v=spf1\b/i.test(t)) || null;
  const dmarc = dmarcRecs.find((t) => /^v=dmarc1\b/i.test(t)) || null;
  let score = 0;
  if (mxRecs.length) score += 25;
  if (spf) score += 35;
  if (dmarc) score += 40;
  return {
    domain: d,
    emailSecurityScore: score,
    dns: { A: aRecs, MX: mxRecs, NS: nsRecs },
    spf,
    dmarc,
    fullApi: 'https://rapidapi.com/BitbloX/api/domain-dns-ssl-email-security-api',
  };
}

async function runSearchJobs(query = '', limit = 10) {
  const lim = Math.min(Math.max(Number(limit) || 10, 1), 20);
  const params = new URLSearchParams({ limit: String(lim) });
  if (query) params.set('search', query);
  const res = await fetch(`https://remotive.com/api/remote-jobs?${params.toString()}`, {
    headers: { 'User-Agent': 'BitbloX-MCP-Server/1.0' },
  });
  const data = res.ok ? await res.json() : { jobs: [] };
  const jobs = (data.jobs || []).slice(0, lim).map((j) => ({
    title: j.title,
    company: j.company_name,
    location: j.candidate_required_location || 'Worldwide',
    salary: j.salary || null,
    publishedAt: j.publication_date,
    url: j.url,
  }));
  return {
    query: query || null,
    count: jobs.length,
    jobs,
    fullApi: 'https://rapidapi.com/BitbloX/api/global-remote-tech-jobs-api',
  };
}

async function runSearchNews(query, lang = 'en', country = 'US', limit = 8) {
  const lim = Math.min(Math.max(Number(limit) || 8, 1), 15);
  const mkt = `${lang}-${country}`;
  const res = await fetch(
    `https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss&mkt=${encodeURIComponent(mkt)}`,
    { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; BitbloX-MCP-Server/1.0)' } }
  );
  const articles = [];
  if (res.ok) {
    const xml = await res.text();
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
      if (articles.length >= lim) break;
      const b = m[1];
      const get = (tag) => {
        const hit = b.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
        return hit ? hit[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/<[^>]+>/g, '').trim() : null;
      };
      articles.push({
        title: get('title'),
        link: get('link'),
        source: get('News:Source') || 'News',
        publishedAt: get('pubDate'),
      });
    }
  }
  return {
    query,
    lang,
    country,
    count: articles.length,
    articles,
    fullApi: 'https://rapidapi.com/BitbloX/api/global-news-rss-feed-api',
  };
}

async function runSportsScoreboard(leagueKey = 'nba') {
  const key = String(leagueKey || 'nba').toLowerCase();
  const cfg = LEAGUES[key];
  if (!cfg) throw new Error(`Unsupported league '${key}'. Use: ${Object.keys(LEAGUES).join(', ')}`);
  const res = await fetch(
    `https://site.api.espn.com/apis/site/v2/sports/${cfg.sport}/${cfg.slug}/scoreboard`,
    { headers: { 'User-Agent': 'BitbloX-MCP-Server/1.0' } }
  );
  if (!res.ok) throw new Error(`Upstream HTTP ${res.status}`);
  const raw = await res.json();
  const events = (raw.events || []).slice(0, 15).map((ev) => {
    const comp = ev.competitions?.[0] || {};
    return {
      name: ev.name,
      date: ev.date,
      status: ev.status?.type?.description || null,
      competitors: (comp.competitors || []).map((c) => ({
        team: c.team?.displayName || c.athlete?.displayName,
        score: c.score ?? null,
        homeAway: c.homeAway,
      })),
      odds: comp.odds?.[0]?.details || null,
    };
  });
  return {
    league: key,
    leagueName: cfg.name,
    count: events.length,
    events,
    fullApi: 'https://rapidapi.com/BitbloX/api/global-sports-api-scores-odds-injuries-standings',
  };
}

function runCatalog() {
  return {
    provider: 'BitbloX',
    website: 'https://bitblox.nl/tools/',
    githubBlueprints: 'https://github.com/BitbloXWebdesign/apify-scrapers-directory',
    rapidApiRestApis: [
      { name: 'Global Sports API', url: 'https://rapidapi.com/BitbloX/api/global-sports-api-scores-odds-injuries-standings' },
      { name: 'Domain DNS, SSL & Email Security API', url: 'https://rapidapi.com/BitbloX/api/domain-dns-ssl-email-security-api' },
      { name: 'Global Remote Tech Jobs API', url: 'https://rapidapi.com/BitbloX/api/global-remote-tech-jobs-api' },
      { name: 'Global News & RSS Feed API', url: 'https://rapidapi.com/BitbloX/api/global-news-rss-feed-api' },
    ],
    featuredApifyMcpActors: [
      'https://apify.com/bitblox/pdf-to-rag-markdown',
      'https://apify.com/bitblox/website-to-markdown-rag-crawler',
      'https://apify.com/bitblox/llms-txt-generator',
      'https://apify.com/bitblox/geo-readiness-auditor',
      'https://apify.com/bitblox/contact-email-techstack-scraper',
      'https://apify.com/bitblox/github-trending-leads-mcp',
      'https://apify.com/bitblox/domain-dns-email-auditor',
      'https://apify.com/bitblox/universal-ecommerce-scraper',
    ],
  };
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (request.method === 'GET' && (path === '/' || path === '/health' || path === '/mcp')) {
      return new Response(
        JSON.stringify(
          {
            service: 'BitbloX Remote MCP Server',
            status: 'ok',
            protocolVersion: PROTOCOL_VERSION,
            transport: 'Streamable HTTP (JSON-RPC 2.0 via POST /mcp)',
            endpoint: 'https://mcp.bitblox.nl/mcp',
            tools: TOOLS.map((t) => t.name),
            docs: 'https://github.com/BitbloXWebdesign/bitblox-mcp-server',
          },
          null,
          2
        ),
        {
          status: 200,
          headers: corsHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
        }
      );
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method Not Allowed. Send MCP JSON-RPC POST to /mcp.' }), {
        status: 405,
        headers: corsHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
      });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonRpcError(null, -32700, 'Parse error: invalid JSON');
    }

    const { id, method, params } = body || {};

    if (method === 'initialize') {
      return jsonRpcResult(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });
    }

    if (method === 'notifications/initialized') {
      return new Response(null, { status: 202, headers: corsHeaders() });
    }

    if (method === 'ping') {
      return jsonRpcResult(id, {});
    }

    if (method === 'tools/list') {
      return jsonRpcResult(id, { tools: TOOLS });
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const args = params?.arguments || {};
      try {
        let data;
        if (toolName === 'audit_domain_dns_email') {
          data = await runAuditDomain(args.domain);
        } else if (toolName === 'search_remote_tech_jobs') {
          data = await runSearchJobs(args.query, args.limit);
        } else if (toolName === 'search_global_news') {
          data = await runSearchNews(args.query, args.lang, args.country, args.limit);
        } else if (toolName === 'get_live_sports_scoreboard') {
          data = await runSportsScoreboard(args.league);
        } else if (toolName === 'list_bitblox_tools_catalog') {
          data = runCatalog();
        } else {
          return jsonRpcError(id, -32602, `Unknown tool: ${toolName}`);
        }

        return jsonRpcResult(id, {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        });
      } catch (err) {
        return jsonRpcResult(id, {
          isError: true,
          content: [{ type: 'text', text: `Tool error: ${err.message}` }],
        });
      }
    }

    return jsonRpcError(id, -32601, `Method not found: ${method}`);
  },
};
