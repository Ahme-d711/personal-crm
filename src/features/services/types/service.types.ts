export interface ServiceOption {
  id: string;
  name: string;
  defaultPrice: number | null;
  isActive: boolean;
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string | null;
  defaultPrice: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  totalContacts: number;
  activeClients: number;
}
