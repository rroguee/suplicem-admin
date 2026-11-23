import protectedApi from "./protectedApi";
import { User } from "./usersService";

export interface DashboardMetricsSummary {
  totalBilled: number;
  totalTons: number;
  pendingOrdersCount: number;
  activeTripsCount: number;
  activeDeliveriesCount: number;
  clientsCount: number;
  driversCount: number;
  sellersCount: number;
  pendingUsersCount: number;
  aiRiskCount: number;
}

export interface DashboardDriverInfo {
  names?: string;
  lastNames?: string;
  phone?: string;
}

export interface DashboardActiveTrip {
  id?: string;
  tripNumber?: string;
  status?: string;
  totalTons?: number;
  driverName?: string;
  driverPhone?: string;
  driver?: DashboardDriverInfo;
}

export interface DashboardCompletedTrip {
  id?: string;
  tripNumber: string;
  totalTons: number;
  clientName?: string;
  driverName?: string;
  date?: string;
}

export interface DashboardOrderItem {
  name?: string;
  unit?: string;
  quantity?: number;
  unitPrice?: number;
  subtotal?: number;
}

export interface DashboardOrder {
  id?: string;
  userId?: string;
  orderNumber?: number;
  status?: string;
  items?: DashboardOrderItem[];
  userNames?: string;
  userLastNames?: string;
  totalTons?: number;
  createdAt?: string;
}

export interface TopSellerSummary {
  uid: string;
  names: string;
  lastNames: string;
  sellerCode: string;
  phone?: string;
  totalBilled: number;
  totalTons: number;
  clientsCount: number;
  ordersCount: number;
}

export interface DriverSummary {
  uid: string;
  names: string;
  lastNames: string;
  phone?: string;
  vehicle?: {
    brand?: string;
    model?: string;
    tons?: string | number;
    year?: string | number;
    plateNumber?: string;
  };
  isOnRoute: boolean;
  completedTripsCount: number;
  totalDeliveredTons: number;
}

export interface DashboardSummaryResponse {
  success: boolean;
  metrics: DashboardMetricsSummary;
  activeTrips: DashboardActiveTrip[];
  completedTrips: DashboardCompletedTrip[];
  clients: User[];
  recentOrders: DashboardOrder[];
  pendingOrders: DashboardOrder[];
  pendingUsers: User[];
  topSellers: TopSellerSummary[];
  driversSummary: DriverSummary[];
}

export const getDashboardSummary = async (force = false): Promise<DashboardSummaryResponse> => {
  const response = await protectedApi.get("/dashboard/summary", {
    params: force ? { force: "true" } : {},
  });
  return response.data;
};
