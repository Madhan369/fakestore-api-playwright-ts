import { TestAnnotation } from '@playwright/test';

export type AllureSeverity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

/**
 * Builds Playwright annotations linking a test to its Excel Test Case ID
 * and Allure metadata (epic, feature, story, severity).
 */
export function allureMeta(
  testCaseId: string,
  feature: string,
  story: string,
  severity: AllureSeverity = 'normal',
  epic = 'FakeStore REST API'
): TestAnnotation[] {
  return [
    { type: 'testcase', description: testCaseId },
    { type: 'epic', description: epic },
    { type: 'feature', description: feature },
    { type: 'story', description: story },
    { type: 'severity', description: severity },
  ];
}
