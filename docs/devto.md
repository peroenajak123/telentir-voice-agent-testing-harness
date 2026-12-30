---
title: "Building a Telentir Voice Agent Testing Harness: Testing Boundaries Without Guessing at an API"
description: "A practical look at repeatable voice-agent scenario fixtures, result capture, regression comparison, and why a testing harness should not pretend to make undocumented calls."
tags: ai, typescript, api, voice
---

# Building a Telentir Voice Agent Testing Harness: Testing Boundaries Without Guessing at an API

Voice-agent workflows are easy to try once and harder to exercise consistently. A prompt changes, a routing rule is adjusted, or an escalation path is revised. If the test is an informal one-off, it can be difficult to tell what was actually tested and whether the next run is comparable.

This repository is a small TypeScript starting point for repeatable testing around Telentir-oriented voice-agent scenarios. Its aim is deliberately modest: represent a scenario, prepare a concise brief, record a result supplied by an authorized test process, and compare results across runs. It does not claim to initiate calls or connect to a Telentir API.

That distinction is important. The supplied [Telentir documentation](https://telentir.com/docs) describes quickstarts, integrations, and deployment resources, but does not specify a test-call endpoint, SDK call, or request and response schema. Rather than inventing one, the harness keeps its current behavior local and leaves any live integration for a separately verified adapter.

## Start with a fixture you can review

A useful test starts with explicit inputs and an expected outcome. The harness represents a fixture with an ID, a name, a category, an input, and an expected result description. Categories cover prompt, language, routing, tool, and escalation scenarios:

```ts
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
```

This is test data for the harness, not a Telentir API payload. A category gives a suite a helpful label; it does not imply that Telentir accepts a corresponding field or supports a particular operation. Keeping fixtures local and provider-neutral makes it possible to work on repeatability without asserting an undocumented provider contract.

Before preparing a test brief, `validateScenario` checks the required values. It reports missing IDs, names, inputs, and expected descriptions, as well as an empty exact-text expectation. `prepareTestCall` turns a valid fixture into a readable brief. Its name refers to preparation of the test plan, not a remote call:

```ts
const brief = prepareTestCall(scenario);
console.log(brief);
```

The function does not contact the network. A person or an independently implemented, authorized adapter must perform any actual test call.

## Capture what happened without overstating it

After a test process produces an observation, the caller can pass it to `captureResult`. If a scenario defines `expectedText`, and the caller reports a successful observation whose text differs, the harness changes that result to `failed`. If there is no exact text expectation, the harness preserves the supplied status rather than claiming to judge the quality of a conversation.

```ts
const result = captureResult(scenario, {
  status: 'success',
  observedText: 'Hello, how can I help?',
});
```

This is intentionally not a semantic evaluator. Text equality can be useful for a narrow deterministic check, but real voice-agent testing may involve language variation, timing, audio, routing, tools, or an escalation outcome. Those require carefully selected assertions and verified integration support. The harness does not infer them from a transcript or a successful HTTP request.

The result status preserves five cases: `pending`, `success`, `failed`, `unknown`, and `unavailable`. These states should not be collapsed into a boolean. A test with no reliable observation is not a pass, and unavailable data is not the same as a confirmed failure. The report generator counts pending and unknown together as awaiting determination, while keeping unavailable separate and listing failures with their scenario IDs and details.

## Regression comparison and useful reports

Regression checks need to make changes visible without hiding data gaps. `compareResults` compares baseline and current results by scenario ID. It returns each side’s status, whether the status changed, and the literal status `missing` when a scenario appears in only one run. The comparison does not invent a status for absent data.

`createFailureReport` produces a compact summary suitable for a local CI report or review step: total, passed, failed, pending, unavailable, and a list of failed cases. This is a small data structure, not a hosted dashboard. The project stores no results automatically and does not define a retention system.

Together, fixture validation, brief preparation, capture, comparison, and reporting make the repeatable part of testing inspectable. They provide a useful boundary while avoiding a larger claim that the harness has executed or evaluated real calls.

## Why the API boundary stays absent

The project configuration points to Telentir's public API page at [telentir.com/api](https://telentir.com/api) and the [documentation](https://telentir.com/docs). Neither the available reference material nor the selected project reference documents an operation for test-call preparation. The SDK package name appearing in general provider configuration does not establish that it has a particular method, payload, or response. So the current source does not make a speculative SDK call.

If you add a live adapter, first verify the current supported operation and exact data shape from Telentir’s documentation. Keep it behind a clear integration boundary, add tests with documented response examples mocked at the transport boundary, and make network integration tests opt-in. The current unit tests are deterministic and work offline without credentials.

Most importantly, keep side effects explicit. A test harness should not start a call merely because a file was imported or a test suite ran. Starting a call, transferring it, sending a message, or changing business data requires a clear user action and verified permission. This repository's current brief generator has no side effects at all.

## Running the local project

The project requires Node.js and npm. Install dependencies, run the offline tests, and compile the TypeScript:

```sh
npm install
npm test
npm run build
```

The Jest suite covers valid and invalid fixtures, preparation behavior, exact-text match and mismatch, status comparison including missing and unknown results, and the failure-report counts. It does not use real Telentir credentials or external services. `TELENTIR_API_KEY` appears in `.env.example` for a future server-side integration, but is not read by this local implementation; creating a `.env` file is not necessary for the current tests.

The essential source is `src/index.ts`; tests are in `src/__tests__/index.test.ts`. This is a TypeScript library with no graphical UI, so a screenshot would be misleading rather than useful. The README contains setup, example usage, capability limits, and security notes.

## Privacy, recordings, and production responsibility

Even a test system can encounter sensitive call details. This local harness does not capture phone numbers, recordings, or customer transcripts, and it does not log them. If you build on it to connect a real workflow, define what data is necessary, who can access it, how long it is retained, and how it is removed. Avoid logging API keys, full phone numbers, private transcripts, and customer data by default; keep credentials server-side and out of browser bundles.

A test-call demo also carries responsibilities that do not disappear because the purpose is development. Obtain required recording consent, observe applicable telephony and privacy regulations, use authorized numbers and test participants, and follow the provider’s current documentation and account requirements. These are deployment responsibilities, not capabilities supplied by this project.

## A small foundation, not a turnkey call runner

The project’s value is in an explicit and reviewable shape for local scenarios and results. The fixtures make inputs and expectations visible; the capture helper applies only a narrow declared assertion; regression comparison preserves missing and unknown states; and the report identifies failures without pretending unavailable data passed.

That foundation can be extended when a supported integration is established. Until then, the most honest version of a Telentir testing harness is one that clearly separates what it can do locally from what would require a documented provider operation. That separation keeps tests reproducible, makes future work easier to review, and avoids turning an example into a false claim of live behavior.

Explore Telentir at [telentir.com](https://telentir.com) and consult the [current documentation](https://telentir.com/docs) before implementing a live integration.
