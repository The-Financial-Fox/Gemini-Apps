
export enum Tab {
  Summary = 'summary',
  Roast = 'roast',
  Chat = 'chat',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
