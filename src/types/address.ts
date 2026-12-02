export interface Address {
  longitude: number;
  description: string;
  placeId: string;
  latitude: number;
  additionalInfo?: string;
  recipientName?: string;
  recipientDocument?: string;
  recipientDocumentType?: "Cédula" | "Pasaporte" | string;
  userUid?: string;
}
