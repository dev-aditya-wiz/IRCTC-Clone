import type { BerthSeat, BaySeatState } from './types';

export interface BerthIntelligence {
  bayNumber: number;
  hasWindowView: boolean;
  hasChargingSocket: boolean;
  isQuietMidCoach: boolean;
  isNearDoor: boolean;
  zoneLabel: 'Quiet Mid-Coach' | 'Near Door / Washroom' | 'Standard Bay';
  tags: Array<{
    id: 'window' | 'charging' | 'quiet' | 'door';
    label: string;
    shortLabel: string;
  }>;
}

export function getBerthIntelligence(
  berthNumber: number,
  berthType: BerthSeat['type'] | BaySeatState['berthType'],
  totalBays = 9,
  berthsPerBay = 8
): BerthIntelligence {
  const bayNumber = Math.max(1, Math.floor((berthNumber - 1) / berthsPerBay) + 1);
  const hasWindowView = berthType === 'LB' || berthType === 'SL';
  const hasChargingSocket = bayNumber >= 2 && bayNumber <= 8;
  const isQuietMidCoach = bayNumber >= 4 && bayNumber <= 6;
  const isNearDoor = bayNumber === 1 || bayNumber >= totalBays;

  const zoneLabel: BerthIntelligence['zoneLabel'] = isNearDoor
    ? 'Near Door / Washroom'
    : isQuietMidCoach
      ? 'Quiet Mid-Coach'
      : 'Standard Bay';

  const tags: BerthIntelligence['tags'] = [];
  if (hasWindowView) {
    tags.push({ id: 'window', label: 'Window View', shortLabel: 'Window' });
  }
  if (hasChargingSocket) {
    tags.push({ id: 'charging', label: 'Charging Socket', shortLabel: 'Socket' });
  }
  if (isQuietMidCoach) {
    tags.push({ id: 'quiet', label: 'Quiet Mid-Coach', shortLabel: 'Quiet' });
  } else if (isNearDoor) {
    tags.push({ id: 'door', label: 'Near Door / Washroom', shortLabel: 'Near Door' });
  }

  return {
    bayNumber,
    hasWindowView,
    hasChargingSocket,
    isQuietMidCoach,
    isNearDoor,
    zoneLabel,
    tags,
  };
}
