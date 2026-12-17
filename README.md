# BitbloX Remote MCP Server

[![Glama MCP Server](https://glama.ai/mcp/connectors/nl.bitblox.mcp/bitblo-x-remote-mcp-server/badge)](https://glama.ai/mcp/connectors/nl.bitblox.mcp/bitblo-x-remote-mcp-server)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-bitbloxwebdesign-bitblox-mcp-server-d91b1e95/badge.svg)](https://www.tensorblock.co/mcp/servers/github-bitbloxwebdesign-bitblox-mcp-server-d91b1e95)

Zero-install, zero-API-key hosted [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server over **Streamable HTTP** (`https://mcp.bitblox.nl/mcp`).

Connect Claude, Cursor, VS Code, or Windsurf in seconds to **10 live read-only tools** and **3 built-in prompts** covering LLM pricing, CVE/OSV dependency security, npm/PyPI releases, domain DNS/SPF/DMARC audits, EU VIES VAT validation, ECB forex rates, academic papers, remote tech jobs, real-time news, and live sports scores.

## Why Use This Server?

- **Zero local install:** No Node.js, Python, or Docker required.
- **No API keys needed:** Works out of the box over HTTPS.
- **MCP 2025-03-26 compliant:** Includes `readOnlyHint` tool annotations and built-in MCP prompts.
- **Sub-second global edge:** Hosted on the BitbloX Edge Network.

## Quick Connect

**Remote Endpoint:** `https://mcp.bitblox.nl/mcp`

### Claude Code
```bash
claude mcp add --transport http bitblox https://mcp.bitblox.nl/mcp
```

### Cursor / Windsurf (`mcp.json`)
```json
{
  "mcpServers": {
    "bitblox": {
      "url": "https://mcp.bitblox.nl/mcp"
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)
```json
{
  "servers": {
    "bitblox": {
      "type": "http",
      "url": "https://mcp.bitblox.nl/mcp"
    }
  }
}
```

### Claude Desktop (Custom Connector)
Go to **Settings -> Connectors -> Add custom connector** and enter:
`https://mcp.bitblox.nl/mcp`

## Available Tools (10)

| Tool | Category | Description |
| :--- | :--- | :--- |
| `compare_llm_pricing` | AI & LLMs | Compare live LLM API token prices (USD / 1M tokens) and context windows across OpenAI, Anthropic, Google, DeepSeek, Meta, and Mistral |
| `audit_package_vulnerabilities` | Security | Check npm, PyPI, Go, Maven, crates.io, NuGet, and Packagist packages for known CVEs via Google OSV.dev |
| `lookup_package_release` | Developer | Get the latest release version, license, repository, and metadata for any npm or PyPI package |
| `audit_domain_dns_email` | DNS & Email | Live DNS lookup (A, MX, TXT, NS) + SPF/DMARC email deliverability score (0-100) |
| `validate_eu_vat_and_forex` | EU Finance | Official European Commission VIES VAT number validator + European Central Bank (ECB) forex rates |
| `search_academic_papers` | Research | Search 150M+ scholarly papers via Crossref with citations, authors, DOI, and PDF links |
| `search_remote_tech_jobs` | Careers | Live remote software, AI, DevOps, and design job search |
| `search_global_news` | News | Real-time global news search by keyword, language, and country |
| `get_live_sports_scoreboard` | Sports | Live scores, statuses, and betting odds for 11 leagues (NBA, NFL, NHL, MLB, EPL, UCL, Eredivisie, LaLiga, Bundesliga, F1, UFC) |
| `list_bitblox_tools_catalog` | Directory | Full catalog of all 45 BitbloX MCP-ready Apify tools and 4 RapidAPI REST APIs |

## Built-in Prompts (3)

- `security_audit_domain` — Run a DNS & email deliverability audit and return prioritized fixes.
- `pick_best_llm_model` — Compare live LLM pricing and recommend budget, balanced, and flagship models for a workload.
- `check_dependency_health` — Check both latest release version and known CVEs for an npm or PyPI package.

## Example Prompts to Try

- *"Compare the cheapest DeepSeek, Gemini, and Claude models per 1M tokens right now."*
- *"Check if lodash 4.17.20 on npm has known CVEs and tell me the latest safe version."*
- *"Audit the DNS, SPF, and DMARC setup for cloudflare.com."*
- *"Get today's ECB EUR to USD, GBP, and CHF exchange rates."*
- *"Find the most cited papers on retrieval augmented generation."*

## High-Volume Bulk Extraction & REST APIs

Need bulk exports, scheduling, webhooks, or high-volume REST endpoints?

- **45 MCP-Ready Apify Actors:** [apify.com/bitblox](https://apify.com/bitblox)
- **RapidAPI REST APIs:** [Sports API](https://rapidapi.com/BitbloX/api/global-sports-api-scores-odds-injuries-standings) | [DNS & Email Security API](https://rapidapi.com/BitbloX/api/domain-dns-ssl-email-security-api) | [Remote Tech Jobs API](https://rapidapi.com/BitbloX/api/global-remote-tech-jobs-api) | [Global News API](https://rapidapi.com/BitbloX/api/global-news-rss-feed-api)
- **n8n & Make.com Blueprints:** [BitbloXWebdesign/apify-scrapers-directory](https://github.com/BitbloXWebdesign/apify-scrapers-directory)
- **Tools Overview:** [bitblox.nl/tools](https://bitblox.nl/tools/)

## Self-Hosting

Deploy `worker.js` directly as a Cloudflare Worker (zero dependencies, single ES module file).

## License

MIT
