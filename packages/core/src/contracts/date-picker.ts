import { defineContractTemplate } from '@vhyxseal/core';

/**
 * Default VhyxSeal contract template for the DatePicker component.
 *
 * Instance id is injected at render time: { ...datePickerContract, id: instanceId }
 */
export const datePickerContract = defineContractTemplate({
  type: 'input',
  intent: 'choose-date',
  description: 'Lets the user choose one day from a calendar that opens beside a field',
  requires: [],
  requiredPermissions: [],
  consequence: 'Updates the selected date in the parent form context',
  affects: ['form'],
  reversible: true,
  safetyLevel: 'low',
  requiresConfirmation: false,
  destructive: false,
  contractVersion: '0.0.1',
});
