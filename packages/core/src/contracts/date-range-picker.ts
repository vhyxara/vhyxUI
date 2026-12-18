import { defineContractTemplate } from '@vhyxseal/core';

/**
 * Default VhyxSeal contract template for the DateRangePicker component.
 *
 * Instance id is injected at render time: { ...dateRangePickerContract, id: instanceId }
 */
export const dateRangePickerContract = defineContractTemplate({
  type: 'input',
  intent: 'choose-date-range',
  description: 'Lets the user choose a start and an end day, by typing or from a calendar',
  requires: [],
  requiredPermissions: [],
  consequence: 'Updates the selected start and end dates in the parent form context',
  affects: ['form'],
  reversible: true,
  safetyLevel: 'low',
  requiresConfirmation: false,
  destructive: false,
  contractVersion: '0.0.1',
});
