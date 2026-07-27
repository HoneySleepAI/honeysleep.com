# Conversational Chatbot Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the HoneySleep chatbot full knowledge-base grounding, bounded multi-turn memory, and validated request handling while preserving provider switching and keyword fallback.

**Architecture:** Add a small pure `chat-core.js` module for context serialization, request validation, and message construction. The Express route will use those helpers before invoking the existing provider abstraction, and `chat-widget.js` will keep a short in-memory transcript that is sent with each request.

**Tech Stack:** Node.js, Express, browser JavaScript, Node's built-in test runner

---

## File structure

- Create `chat-core.js`: pure limits, validation, knowledge-context serialization, and conversation-message construction.
- Create `chat-conversation.test.js`: unit and source-contract tests for the new conversation behavior.
- Modify `server.js`: consume `chat-core.js`, pass complete messages to providers, and keep keyword fallback.
- Modify `chat-widget.js`: store and send bounded successful conversation turns.
- Modify `chat-widget.test.js`: update the existing API payload contract.
- Modify `package.json`: include the new test file in the test command.

### Task 1: Define the server conversation contract

**Files:**
- Create: `chat-conversation.test.js`
- Create: `chat-core.js`

- [ ] **Step 1: Write failing unit tests**

Test `normalizeChatRequest` for legacy message-only input, trimmed messages, latest-eight history bounding, invalid roles, malformed history, and oversized content. Test `buildKnowledgeContext` for inclusion of every entry's topic/question/answer and `buildConversationMessages` for system/history/current-message ordering.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --test chat-conversation.test.js`

Expected: FAIL because `chat-core.js` does not exist.

- [ ] **Step 3: Implement the pure helpers**

Export these constants and functions:

```js
const MAX_MESSAGE_LENGTH = 1200;
const MAX_HISTORY_MESSAGES = 8;
const MAX_HISTORY_CONTENT_LENGTH = 1200;

function normalizeChatRequest(body) { /* return { message, history } or throw ChatRequestError */ }
function buildKnowledgeContext(entries) { /* serialize public topic/question/answer fields */ }
function buildConversationMessages(systemPrompt, history, message) {
  return [{ role: "system", content: systemPrompt }, ...history, { role: "user", content: message }];
}
```

Use a `ChatRequestError` carrying HTTP status `400` and a safe client-facing message.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `node --test chat-conversation.test.js`

Expected: all conversation-core tests pass.

### Task 2: Integrate full grounding and history into the server

**Files:**
- Modify: `chat-conversation.test.js`
- Modify: `server.js:1-253`

- [ ] **Step 1: Add failing server source-contract tests**

Verify that `server.js` imports the chat-core helpers, builds context from `loadKnowledge()` rather than matched entries, calls `normalizeChatRequest(req.body)`, and still calls `searchKnowledge(message)` for fallback.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --test chat-conversation.test.js`

Expected: FAIL because `server.js` still constructs context from keyword matches and provider bodies accept separate prompt/message arguments.

- [ ] **Step 3: Implement the server integration**

At the top of `server.js`, import:

```js
const {
  ChatRequestError,
  normalizeChatRequest,
  buildKnowledgeContext,
  buildConversationMessages,
} = require("./chat-core");
```

Change all OpenAI-compatible and Anthropic provider body builders to accept a complete `messages` array. For Anthropic, remove the system message from the array and pass its content through the top-level `system` field. Change `callLLM` to receive `messages`. In `/api/chat`, validate the request, build context from every knowledge entry, append bounded history, and keep the current keyword-based fallback inside the provider-error branch.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `node --test chat-conversation.test.js`

Expected: all server contract and helper tests pass.

### Task 3: Add browser conversation memory

**Files:**
- Modify: `chat-widget.test.js:260-285`
- Modify: `chat-widget.js:1-125`
- Modify: `package.json:5-10`

- [ ] **Step 1: Update the widget contract test and verify RED**

Require an in-memory `history` array, a request payload containing `{ message: text, history: history.slice(-8) }`, successful user/assistant turn insertion, and continued absence of `localStorage` or `sessionStorage`.

Run: `node --test chat-widget.test.js`

Expected: FAIL because the widget currently sends only `{ message: text }`.

- [ ] **Step 2: Implement bounded in-memory history**

Inside each chatbot root controller, declare `const history = [];`. Send `history.slice(-8)` with the new message. After a successful response, append the user turn and returned assistant turn, then trim the array to eight messages. Do not add failed requests and do not persist history.

- [ ] **Step 3: Include the new tests in the project command**

Set the script to:

```json
"test": "node --test support.test.js chat-widget.test.js knowledge.test.js chat-conversation.test.js"
```

- [ ] **Step 4: Run focused and complete verification**

Run:

```powershell
node --test chat-widget.test.js chat-conversation.test.js
npm test
node --check server.js
node --check chat-widget.js
node --check chat-core.js
```

Expected: every command exits `0` with no failing tests or syntax errors.

### Task 4: Verify the live HTTP contract

**Files:**
- No production file changes expected.

- [ ] **Step 1: Start the server with no provider key on a temporary port**

Use a bounded PowerShell process with `PORT` set to an unused local port.

- [ ] **Step 2: Exercise validation and fallback requests**

Verify:

- `{ "message": "Do I need WiFi?" }` returns a grounded fallback reply when the LLM key is absent;
- `{ "message": "What about my partner?", "history": [...] }` is accepted;
- empty, oversized, and malformed-history requests return HTTP `400`;
- `/health` returns HTTP `200`.

- [ ] **Step 3: Stop the temporary server and inspect the final diff**

Confirm only the planned chatbot files were changed by this implementation and unrelated dirty-worktree edits remain intact.
