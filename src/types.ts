export type Track = {
  id: string;
  title: string;
  fileName: string;
  uri: string;
  format: string;
  size: number | null;
  importedAt: number;
};

export type ImportOutcome =
  | { status: 'cancelled' }
  | { status: 'empty'; message: string }
  | { status: 'imported'; tracks: Track[] }
  | { status: 'error'; message: string };
