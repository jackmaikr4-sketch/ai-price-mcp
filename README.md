# AI Price MCP Server (`ai-price-mcp`)

Model Context Protocol (MCP) server for **real-time AI subscription, account, recharge, CDK & API price comparison** across **2,300+ third-party shops and 87,000+ live offers**, updated daily.

Powered by **[AI Price Terminal (aiprice.top)](https://aiprice.top/)** & **[AI聚合比价空间 (aibijia.top)](https://aibijia.top/)**.

## Features
- **`compare_ai_prices`**: Query live **Spot Floor Price**, **30-Day Warranty Benchmark Price**, **Mainstream Median Price** (in both CNY `¥` & `~$USD`), representative verified merchant listings, and buying FAQs for any AI service:
  - [ChatGPT Plus](https://aiprice.top/p/chatgpt-plus/) / [ChatGPT Pro ($100/$200/$500)](https://aiprice.top/p/chatgpt-pro/) / [OpenAI Codex](https://aiprice.top/p/codex/)
  - [Claude Pro](https://aiprice.top/p/claude-pro/) / [Claude Max 5x & 20x](https://aiprice.top/p/claude-max/) / [Claude Code](https://aiprice.top/p/claude-code/) / [Claude API](https://aiprice.top/p/claude-api/)
  - [Gemini Pro](https://aiprice.top/p/gemini-pro/) / [Gemini Ultra 20x](https://aiprice.top/p/gemini-ultra-20x/) / [Google Antigravity IDE](https://aiprice.top/p/antigravity/)
  - [SuperGrok](https://aiprice.top/p/grok/) / [Grok Premium ($30)](https://aiprice.top/p/grok-premium/) / [SuperGrok Heavy](https://aiprice.top/p/supergrok-heavy/)
  - [Cursor Pro & Ultra](https://aiprice.top/p/cursor/) / [Kiro](https://aiprice.top/p/kiro/) / [LLM API Gateways](https://aiprice.top/p/ai-api/)
  - **Side-by-Side Guides**: [ChatGPT vs Claude vs Gemini vs Grok](https://aiprice.top/p/chatgpt-vs-claude-vs-gemini/) · [AI Coding Price Comparison](https://aiprice.top/p/ai-coding-price-comparison/) · [Safe Buying Guide](https://aiprice.top/p/ai-account-buying-guide/)
- **`get_all_ai_price_benchmarks`**: Fetch the full 54-category daily benchmark table in one call.
- **Zero dependencies**: Pure Node.js >= 18 (`fetch` + `stdio` JSON-RPC 2.0), instant startup via `npx`.

## Quick Start (Cursor / Claude Desktop / Claude Code / Windsurf / Cherry Studio)

Add to your `mcp.json` or `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ai-price": {
      "command": "npx",
      "args": ["-y", "github:jackmaikr4-sketch/ai-price-mcp"]
    }
  }
}
```

Or via Claude Code CLI:
```bash
claude mcp add ai-price -- npx -y github:jackmaikr4-sketch/ai-price-mcp
```

## Live Data & Feeds
- **English Web Terminal**: https://aiprice.top/
- **Chinese Web Terminal (中文比价主站)**: https://aibijia.top/
- **LLM Structured Feed (`llms.txt`)**: https://aiprice.top/llms.txt
- **Daily Price-Drop RSS Feed**: https://aibijia.top/feed.xml

## License
MIT
