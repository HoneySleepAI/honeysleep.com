# Conversational Chatbot Upgrade Design

## Goal

Upgrade the existing HoneySleep support chatbot from keyword-gated retrieval to a grounded, multi-turn LLM assistant without changing its visual presentation.

## Current behavior

The browser sends only the latest message. The server scores `knowledge.json` entries with literal keyword overlap, sends up to five matches to the configured LLM, and falls back to the best matched answer if the provider fails. This limits paraphrase handling and makes follow-up questions impossible because earlier turns are not included.

## Chosen approach

Use the complete HoneySleep knowledge base as grounded context for every request. The current knowledge base contains 39 short entries and is small enough that a vector database would add complexity without a meaningful benefit. Add a bounded conversation history so the model can resolve follow-up questions while keeping payload size and cost predictable.

Embeddings and a vector store are intentionally deferred until the knowledge base grows substantially beyond its current size.

## Data flow

1. The browser stores the current page's recent user and assistant turns in memory.
2. Each request sends the new message and at most eight earlier messages to `/api/chat`.
3. The server validates and normalizes the message and history.
4. The server serializes all public entries from `knowledge.json` into the system context.
5. The configured provider receives the system prompt, bounded history, and current user message.
6. If the provider fails, the server uses the existing keyword search for a grounded single-answer fallback.

## Server changes

- Accept `{ message, history }` while remaining compatible with callers that send only `message`.
- Reject empty messages, oversized messages, malformed history, and unsupported history roles.
- Limit accepted history to the latest eight messages and cap individual history content.
- Build full knowledge context from `topic`, `question`, and `answer` fields.
- Change provider request builders to accept a complete messages array.
- Preserve the existing provider configuration, safety prompt, response parser, and keyword fallback.

## Browser changes

- Maintain an in-memory array of successful user/assistant turns per chatbot instance.
- Send the bounded history with each new request.
- Add a turn to history only after a successful server response, preventing failed requests from corrupting conversation state.
- Do not persist conversations across reloads and do not change chatbot visuals.

## Safety and privacy

- API keys remain server-side.
- Conversation history is bounded and held only in browser memory.
- The server continues instructing the model to answer only from supplied HoneySleep information and to refuse confidential implementation details.
- The server does not log message contents.

## Testing

Automated tests will verify:

- the client sends bounded history;
- the server accepts legacy message-only requests;
- the server rejects malformed or oversized input;
- every public knowledge entry is made available to the LLM;
- provider requests include recent history in the correct order;
- the existing keyword fallback remains available;
- the complete existing test suite remains green.

## Out of scope

- Persistent user accounts or cross-device chat history;
- embeddings or a vector database;
- streaming token responses;
- analytics or transcript storage;
- visual redesign of the chat widget;
- changing the active LLM provider or provisioning a Kimi key.
