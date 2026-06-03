export type Budget = "נמוך" | "בינוני" | "גבוה";

export type Destination = {
  name: string;
  country: string;
  image: string;
  budget: Budget;
  tags: string[];
  areas: string[];
  scores: {
    beaches: number;
    nightlife: number;
    food: number;
    family: number;
    shopping: number;
    price: number;
    attractions: number;
  };
  stayOptions: {
    hotels: string[];
    villas: string[];
    apartments: string[];
  };
  attractions: string[];
  dailyPlan: string[];
  pros: string;
  cons: string;
};

export type DestinationResult = Destination & {
  match: number;
  reasons: string[];
  aiSummary?: string;
};