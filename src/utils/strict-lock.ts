import { Alert } from 'react-native';

/**
 * When Strict Lock is on, switching OFF a blocking rule is blocked and the user
 * is offered the choice to turn off Strict Lock. Strict Lock itself is never
 * locked, so the user can never be trapped inside settings.
 */
export function guardRuleDisable(
  ruleLabel: string,
  currentlyOn: boolean,
  strictLock: boolean,
  onChange: () => void,
  onDisableStrictLock: () => void,
): void {
  // Turning a rule ON is always allowed; only turning OFF is guarded.
  if (!currentlyOn || !strictLock) {
    onChange();
    return;
  }

  Alert.alert(
    'Strict Lock is on',
    `Strict Lock prevents turning off ${ruleLabel}. Turn off Strict Lock first to change this shield.`,
    [
      { text: 'Keep locked', style: 'cancel' },
      {
        text: 'Turn off Strict Lock',
        onPress: () => {
          onDisableStrictLock();
          onChange();
        },
      },
    ],
  );
}
