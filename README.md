# BitbloX Remote MCP Server

Zero-install hosted [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server over Streamable HTTP (`https://mcp.bitblox.nl/mcp`) providing live domain DNS/email security audits, remote tech jobs, global news search, and live sports scoreboards.

## Quick Connect (No Local Install)

**Endpoint:** `https://mcp.bitblox.nl/mcp`

### Claude Code
```bash
claude mcp add --transport http bitblox https://mcp.bitblox.nl/mcp
```

### Cursor / VS Code (`mcp.json`)
```json
{
  "mcpServers": {
    "bitblox": {
      "url": "https://mcp.bitblox.nl/mcp"
    }
  }
}
```

## Available Tools

| Tool | Description |
| :--- | :--- |
| `audit_domain_dns_email` | Live DNS lookup (A, MX, TXT, NS) + SPF/DMARC email deliverability score (0-100) |
| `search_remote_tech_jobs` | Aggregated remote software, AI, DevOps, and design job search |
| `search_global_news` | Real-time global news search by keyword, language, and country |
| `get_live_sports_scoreboard` | Live scores, statuses, and betting odds for 11 leagues (NBA, NFL, NHL, MLB, EPL, UCL, Eredivisie, LaLiga, Bundesliga, F1, UFC) |
| `list_bitblox_tools_catalog` | Directory of all 31 BitbloX MCP-ready Apify tools and 4 RapidAPI REST APIs |

## High-Volume REST APIs & Extended Tools

- **Full Tools Directory:** [bitblox.nl/tools](https://bitblox.nl/tools/)
- **RapidAPI REST APIs:** [Sports API](https://rapidapi.com/BitbloX/api/global-sports-api-scores-odds-injuries-standings) | [DNS & Email Security API](https://rapidapi.com/BitbloX/api/domain-dns-ssl-email-security-api) | [Remote Tech Jobs API](https://rapidapi.com/BitbloX/api/global-remote-tech-jobs-api) | [Global News API](https://rapidapi.com/BitbloX/api/global-news-rss-feed-api)
- **31 MCP-Ready Apify Actors:** [apify.com/bitblox](https://apify.com/bitblox)
- **n8n & Make.com Blueprints:** [BitbloXWebdesign/apify-scrapers-directory](https://github.com/BitbloXWebdesign/apify-scrapers-directory)

## Self-Hosting

Deploy `worker.js` directly as a Cloudflare Worker (zero dependencies, ES module format).

## License

MIT
