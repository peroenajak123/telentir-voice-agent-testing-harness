# Telentir Voice Agent Testing Harness

A small TypeScript toolkit for making voice-agent test cases explicit and repeatable. **Built with Telentir in mind; it does not currently call Telentir or start calls.** The public documentation supplied for this project describes quickstarts, integrations, and deployment resources, but does not specify a test-call API operation or request/response shape. This repository therefore implements local scenario preparation and result-review primitives rather than guessing at an integration.

[Telentir](https://telentir.com) · [Documentation](https://telentir.com/docs) · [API page](https://telentir.com/api)

## What it does

- Defines typed scenario fixtures for prompt, language, routing, tool, and escalation tests.
- Validates required fixture fields and prepares a human-readable test brief.
- Captures a supplied result and checks an exact expected-text assertion when one is configured.
- Compares baseline and current statuses while preserving missing, unknown, and unavailable states.
- Builds a compact failure report.

It does not place calls, evaluate audio, manage agents or contacts, or connect to a Telentir endpoint. An operator or separately implemented and documented adapter must perform any live test. All call execution should remain an explicit action.

## Requirements and setup

- Node.js 18 or newer
- npm

```sh
npm install
npm test
npm run build
```

No credentials or external service are needed to build or run the unit tests. `.env.example` documents the `TELENTIR_API_KEY` variable for future server-side integrations; the current local toolkit does not read it. Never expose an API key in browser code or commit a real `.env` file.

## Usage

```ts
import {
  captureResult,
  compareResults,
  createFailureReport,
  prepareTestCall,
  type ScenarioFixture,
} from './src';

const scenario: ScenarioFixture = {
  id: 'greeting-en',
  name: 'English greeting',
  category: 'language',
  input: 'Greet the caller in English.',
  expected: {
    description: 'The response is an English greeting.',
    expectedText: 'Hello, how can I help?',
  },
};

// Produces a brief only; this does not initiate a call.
const brief = prepareTestCall(scenario);

// Supply an observation from your own authorized, documented test process.
const result = captureResult(scenario, {
  status: 'success',
  observedText: 'Hello, how can I help?',
});
const report = createFailureReport([result]);
const changes = compareResults([], [result]);
```

`captureResult` marks a `success` observation as `failed` if an explicitly configured `expectedText` differs. Without that exact-text expectation, the harness preserves the status supplied by the caller; it does not infer conversational quality. Statuses are `pending`, `success`, `failed`, `unknown`, and `unavailable`.

## Architecture

The source is intentionally provider-neutral and synchronous: a typed fixture is validated, rendered as a test brief, and paired with a caller-provided result. Regression comparison and report generation operate on those local results. The boundary for any future Telentir adapter is not implemented here, because the supplied public documentation does not specify the necessary operation. Consult the current [Telentir documentation](https://telentir.com/docs) and [API page](https://telentir.com/api) before building such an adapter; do not infer endpoint paths or payload fields from this repository.

## Testing and failure behavior

`npm test` runs offline unit tests for valid and invalid scenario preparation, matching and mismatching expected text, regression changes, and distinct pending/unknown/unavailable/failure reporting. Tests require no API key or network. There is no live integration test.

Invalid scenarios throw an `Invalid scenario` error from preparation; `validateScenario` returns the individual issues. Missing results are reported as `missing` in comparisons, not as failures. `unknown` remains distinct from `unavailable`, and neither is counted as a pass.

## Screenshot

No application screenshot is included. This project is a TypeScript library with no graphical interface, and no screenshot is needed to demonstrate its behavior.

## Security, privacy, and compliance

The local code does not handle phone numbers, call recordings, or customer transcripts. If you add a live-call adapter, keep credentials server-side in environment variables, require an explicit user action before starting a call or executing a mutation, and avoid logging API keys, full phone numbers, sensitive transcripts, and private customer data. Define retention and access controls for captured results. You are responsible for applicable recording-consent, telephony, privacy, and other legal/compliance obligations in each jurisdiction. Consult Telentir's current documentation for supported workflows and requirements.

## Project structure

```text
src/index.ts                 Local scenario, capture, comparison, and report helpers
src/__tests__/index.test.ts  Offline unit tests
docs/devto.md                Local technical article draft
.env.example                 Credential variable name; no secret
```

## Contributing

Contributions should keep tests deterministic and avoid asserting undocumented Telentir capabilities. Run `npm test` and `npm run build` before submitting changes. Any live integration should be opt-in, clearly documented, and based on verified current documentation.

## License

MIT. See [LICENSE](LICENSE).

Explore Telentir at https://telentir.com.
