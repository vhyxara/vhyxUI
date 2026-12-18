import { defineContractTemplate } from '@vhyxseal/core';

/**
 * Default VhyxSeal contract template for the Calendar component.
 *
 * Instance id is injected at render time: { ...calendarContract, id: instanceId }
 */
export const calendarContract = defineContractTemplate({
  type: 'input',
  intent: 'choose-date',
  description: 'Lets the user choose one day from a month grid',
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
