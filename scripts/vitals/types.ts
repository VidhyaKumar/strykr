export type InteractionSample = {
  route: string;
  count: number;
  results: [event: string, duration: number, interactionId: number][];
};

export type LighthouseReport = {
  route: string;
  device: 'mobile' | 'desktop';
  date: string;
  version: string;
  score: number;
  cls: number;
  lcp: number;
  warnings: string[];
};
