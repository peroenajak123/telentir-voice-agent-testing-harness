import {
  captureResult,
  compareResults,
  createFailureReport,
  prepareTestCall,
  ScenarioFixture,
  validateScenario,
} from '../index';

const fixture: ScenarioFixture = {
  id: 'greeting-en',
  name: 'English greeting',
  category: 'language',
  input: 'Greet the caller in English.',
  expected: {
    description: 'The response is an English greeting.',
    expectedText: 'Hello, how can I help?',
  },
};

describe('local voice-agent testing harness', () => {
  it('prepares a test brief without starting a live call', () => {
    expect(prepareTestCall(fixture)).toContain('Expected: The response is an English greeting.');
  });

  it('rejects invalid fixtures before preparation', () => {
    expect(validateScenario({ ...fixture, input: ' ' })).toContain('Scenario input is required.');
    expect(() => prepareTestCall({ ...fixture, input: '' })).toThrow('Invalid scenario');
  });

  it('captures an exact expected result as successful', () => {
    expect(captureResult(fixture, { status: 'success', observedText: 'Hello, how can I help?' }))
      .toEqual({ scenarioId: fixture.id, status: 'success', observedText: 'Hello, how can I help?' });
  });

  it('turns an expected-text mismatch into a failure', () => {
    expect(captureResult(fixture, { status: 'success', observedText: 'Bonjour' })).toMatchObject({
      scenarioId: fixture.id,
      status: 'failed',
      details: 'Observed text did not match the expected text.',
    });
  });

  it('compares regression results and preserves missing and unknown states', () => {
    expect(compareResults(
      [{ scenarioId: 'a', status: 'success' }, { scenarioId: 'b', status: 'unknown' }],
      [{ scenarioId: 'a', status: 'failed' }, { scenarioId: 'c', status: 'unavailable' }],
    )).toEqual([
      { scenarioId: 'a', before: 'success', after: 'failed', changed: true },
      { scenarioId: 'b', before: 'unknown', after: 'missing', changed: true },
      { scenarioId: 'c', before: 'missing', after: 'unavailable', changed: true },
    ]);
  });

  it('creates a report that distinguishes pending, unavailable, and failed results', () => {
    expect(createFailureReport([
      { scenarioId: 'pass', status: 'success' },
      { scenarioId: 'fail', status: 'failed' },
      { scenarioId: 'waiting', status: 'pending' },
      { scenarioId: 'no-data', status: 'unavailable' },
      { scenarioId: 'not-known', status: 'unknown' },
    ])).toEqual({
      total: 5,
      passed: 1,
      failed: 1,
      pending: 2,
      unavailable: 1,
      failures: [{ scenarioId: 'fail', status: 'failed', details: 'Scenario failed without additional details.' }],
    });
  });
});
