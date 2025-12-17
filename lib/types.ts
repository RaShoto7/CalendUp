export type ExtractedEvent = {
  title: string;
  start: string; // ISO 8601 string
  end: string;
  location?: string;
  description?: string;
};

export type ExtractResponse = {
  timezone: string;
  events: ExtractedEvent[];
};
