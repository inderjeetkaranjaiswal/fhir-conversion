
export interface FhirBundle {
  resourceType: "Bundle";
  type: string;
  entry: FhirEntry[];
}

export interface FhirEntry {
  fullUrl?: string;
  resource: {
    resourceType: string;
    id: string;
    [key: string]: any;
  };
}

export enum ConversionStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface InteropState {
  inputText: string;
  outputBundle: FhirBundle | null;
  status: ConversionStatus;
  error: string | null;
  history: {
    id: string;
    timestamp: number;
    inputSnippet: string;
    resourceCount: number;
  }[];
}
