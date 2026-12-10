# Security

claude-recapped reads your local Claude Code transcripts (`~/.claude/projects/*.jsonl`) and builds the recap **on your machine**. It has zero dependencies, makes no network request with your data, writes a single local HTML file and opens it in your browser.

A vulnerability here would be anything that sends transcript content off the machine, or lets a crafted transcript run code in the generated page (HTML or script injection).

Please report it privately: **Security › Report a vulnerability** on this repository, not in a public issue. Use made-up transcripts in your report, never real ones.
