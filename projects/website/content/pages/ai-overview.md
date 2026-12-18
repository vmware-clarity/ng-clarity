---
title: AI Overview
---

# AI

<p class="component-summary">
  Clarity's AI building blocks help an application work with an AI assistant. They ship in the
  <code cds-text="code">&#64;clr/angular/experimental/ai</code> entry point of <code cds-text="code">&#64;clr/angular</code>,
  so an application that already uses Clarity has nothing extra to install.
</p>

This entry point is experimental: its API and import path can change in a minor release.

## What is available

- [Context](/documentation/contextual-engine) describes the page your user is looking at, so an assistant can
  answer questions about it. One call returns the route, and the controls and content on the page with their
  labels and state. Marks keep sensitive values and your own assistant UI out of it.

## AI coding agents

Building with Clarity, rather than adding an assistant to your application? [AI Agents](/pages/ai) describes the
guidance Clarity ships for coding agents such as Claude Code, Codex, Cursor and GitHub Copilot.
