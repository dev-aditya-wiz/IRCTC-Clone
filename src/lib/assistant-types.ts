export type AssistantActionCard =
  | {
      kind: 'trains';
      title: string;
      subtitle: string;
      trains: Array<{
        trainNumber: string;
        trainName: string;
        fromCode: string;
        toCode: string;
        departureTime: string;
        arrivalTime: string;
        duration: string;
        classCode: string;
        availabilityLabel: string;
        price: number;
        bookHref: string;
      }>;
    }
  | {
      kind: 'pnr';
      pnr: string;
      formattedPnr: string;
      status: 'CONFIRMED' | 'RAC' | 'WL';
      trainNumber: string;
      trainName: string;
      routeLabel: string;
      coach: string;
      berth: string;
      berthType: string;
      nextHalt: string;
      nextHaltEta: string;
      platform: string;
      commandHref: string;
      passHref: string;
    }
  | {
      kind: 'catering';
      stationCode: string;
      stationName: string;
      pnr: string;
      eta: string;
      meals: Array<{
        id: string;
        name: string;
        price: number;
        vendor: string;
        rating: number;
      }>;
      orderHref: string;
    }
  | {
      kind: 'station_hub';
      stationCode: string;
      stationName: string;
      serviceTitle: string;
      badgeText: string;
      priceLabel: string;
      platformNote: string;
      reserveHref: string;
    }
  | {
      kind: 'connecting';
      hubCode: string;
      hubName: string;
      leg1Summary: string;
      leg2Summary: string;
      bufferDuration: string;
      totalDuration: string;
      totalFare: number;
      routesHref: string;
    }
  | {
      kind: 'vacancy';
      trainNumber: string;
      trainName: string;
      coach: string;
      vacantCount: number;
      totalBerths: number;
      platformNote: string;
      vacancyHref: string;
    };

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  cards?: AssistantActionCard[];
  engine?: 'local-rail-intent' | 'gemini-enhanced';
  timestamp: string;
}
