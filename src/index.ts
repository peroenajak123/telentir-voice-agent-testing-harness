/**
 * Local, provider-neutral primitives for preparing and reviewing voice-agent
 * tests. This module deliberately does not make Telentir API calls: the
 * supplied public documentation does not specify a test-call API operation.
 */

export type ScenarioCategory = 'prompt' | 'language' | 'routing' | 'tool' | 'escalation';

export interface ExpectedOutcome {
  /** A human-readable assertion for the reviewer or an external test adapter. */
  description: string;
  /** Optional exact expected text, compared only when an observation is supplied. */
  expectedText?: string;
}

export interface ScenarioFixture {
  id: string;
  name: string;
  category: ScenarioCategory;
  input: string;
  expected: ExpectedOutcome;
}

export type ResultStatus = 'pending' | 'success' | 'failed' | 'unknown' | 'unavailable';

export interface ScenarioResult {
  scenarioId: string;
  status: ResultStatus;
  observedText?: string;
  details?: string;
}

export interface FailureReport {
  total: number;
  passed: number;
  failed: number;
  pending: number;
  unavailable: number;
  failures: Array<{ scenarioId: string; status: ResultStatus; details: string }>;
}

/** Validate fixture shape before handing it to a call runner or human tester. */
export function validateScenario(scenario: ScenarioFixture): string[] {
  const issues: string[] = [];
  if (!scenario.id.trim()) issues.push('Scenario id is required.');
  if (!scenario.name.trim()) issues.push('Scenario name is required.');
  if (!scenario.input.trim()) issues.push('Scenario input is required.');
  if (!scenario.expected.description.trim()) issues.push('Expected outcome description is required.');
  if (scenario.expected.expectedText !== undefined && !scenario.expected.expectedText.trim()) {
    issues.push('Expected text cannot be empty when provided.');
  }
  return issues;
}

/**
 * Prepare a readable test-call brief. This does not initiate a call or contact
 * Telentir; an operator or separately documented integration must do that.
 */
export function prepareTestCall(scenario: ScenarioFixture): string {
  const issues = validateScenario(scenario);
  if (issues.length) throw new Error(`Invalid scenario: ${issues.join(' ')}`);
  return [
    `Scenario: ${scenario.name} (${scenario.id})`,
    `Category: ${scenario.category}`,
    `Input: ${scenario.input}`,
    `Expected: ${scenario.expected.description}`,
  ].join('\n');
}

/** Capture a result and apply only the exact-text assertion the fixture requests. */
export function captureResult(
  scenario: ScenarioFixture,
  observation: Omit<ScenarioResult, 'scenarioId'>,
): ScenarioResult {
  if (observation.status === 'success' && scenario.expected.expectedText !== undefined &&
      observation.observedText !== scenario.expected.expectedText) {
    return {
      ...observation,
      scenarioId: scenario.id,
      status: 'failed',
      details: observation.details ?? 'Observed text did not match the expected text.',
    };
  }
  return { ...observation, scenarioId: scenario.id };
}

/** Compare two captured runs by scenario id without collapsing unknown states. */
export function compareResults(
  baseline: readonly ScenarioResult[],
  current: readonly ScenarioResult[],
): Array<{ scenarioId: string; before: ResultStatus | 'missing'; after: ResultStatus | 'missing'; changed: boolean }> {
  const ids = new Set([...baseline.map((item) => item.scenarioId), ...current.map((item) => item.scenarioId)]);
  const beforeById = new Map(baseline.map((item) => [item.scenarioId, item.status]));
  const afterById = new Map(current.map((item) => [item.scenarioId, item.status]));
  return [...ids].sort().map((scenarioId) => {
    const before = beforeById.get(scenarioId) ?? 'missing';
    const after = afterById.get(scenarioId) ?? 'missing';
    return { scenarioId, before, after, changed: before !== after };
  });
}

export function createFailureReport(results: readonly ScenarioResult[]): FailureReport {
  const failures = results
    .filter((result) => result.status === 'failed')
    .map((result) => ({
      scenarioId: result.scenarioId,
      status: result.status,
      details: result.details ?? 'Scenario failed without additional details.',
    }));
  return {
    total: results.length,
    passed: results.filter((result) => result.status === 'success').length,
    failed: failures.length,
    pending: results.filter((result) => result.status === 'pending' || result.status === 'unknown').length,
    unavailable: results.filter((result) => result.status === 'unavailable').length,
    failures,
  };
}
