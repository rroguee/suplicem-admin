import protectedApi from "./protectedApi";
import type { Address } from "@/types/address";

export interface OrdersQueryParams {
  status?: string;
  deliveryType?: string;
  userId?: string;
  sellerId?: string;
  withoutTrip?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}


  export interface ApproveTripPlanItem {
    totalTons: number;
    driverId?: string;
    comments?: string;
    deliveryId?: string;
    destinationAddress?: Address | null;
  }

  export interface QuotedOrderItem {
  productId: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  baseSubtotal: number;
  subtotal: number;
  discount: number;
  tons: number;
}

export interface OrderQuoteResponse {
  items: QuotedOrderItem[];
  baseTotal: number;
  totalAmount: number;
  totalDiscount: number;
  totalTons: number;
}

export const quoteOrder = async (
  items: { productId: string; quantity: number }[]
): Promise<{ success: boolean; quote?: OrderQuoteResponse; message?: string }> => {
  const response = await protectedApi.post("/orders/quote", { items });
  return response.data;
};

export const getOrders = async (params?: OrdersQueryParams) => {
    const response = await protectedApi.get('/orders', { params });
    return response.data;
  };
  
  export const approveOrder = async (id: string, driverId?: string, tripsPlan?: ApproveTripPlanItem[]) => {
    const playload: Record<string, unknown> = {status: "approved"};
    if (driverId) {
      playload.driverId = driverId;
    }
    
    if (tripsPlan && tripsPlan.length > 0) {
      playload.tripsPlan = tripsPlan;
    }

    const response = await protectedApi.patch(`/orders/${id}/status`, playload );
    return response.data;
  };
  
  export const rejectedOrder = async (id: string, reason: string) => {
    const response = await protectedApi.patch(`/orders/${id}/status`, {
      status: "rejected",
      reason: reason,
    });
    return response.data;
  };
  
  export const getOrdersWithStatus = async (status: string) => {
    const response = await protectedApi.get("/orders", {
      params: { status },
    });
    return response.data;
  };

  export const getOrderTracking = async (orderId: string) => {
  const response = await protectedApi.get(`/orders/${orderId}/tracking`);
  return response.data;
};

export interface OrderAddressPayload {
  description: string;
  placeId: string;
  latitude: number;
  longitude: number;
  additionalInfo?: string;
  recipientName?: string;
  recipientDocument?: string;
  recipientDocumentType?: string;
  userUid?: string;
}

export interface OrderDeliveryPayload {
  id?: string;
  productId: string;
  quantity: number;
  unit?: string;
  address?: OrderAddressPayload;
  status?: string;
}

export interface CreateOrderPayload {
  userId: string;
  createdBySellerId?: string;
  createdByAdminId?: string;
  deliveryType: "domicilio" | "almacen";
  deliveryAddress?: OrderAddressPayload;
  deliveries?: OrderDeliveryPayload[];
  items: {
    productId: string;
    name?: string;
    quantity: number;
    unit?: string;
  }[];
  paymentMethod?: "transfer" | "credit";
  bankAccountId?: string;
  bankReferenceNumber?: string;
  creditNote?: string;
  comments?: string;
}

export const createOrder = async (orderData: CreateOrderPayload, idempotencyKey?: string) => {
  const headers: Record<string, string> = {};
  if (idempotencyKey) {
    headers["Idempotency-Key"] = idempotencyKey;
  }
  const response = await protectedApi.post("/orders", orderData, { headers });
  return response.data;
};

export const getOrderDetail = async (id: string) => {
  const response = await protectedApi.get(`/orders/${id}`);
  return response.data;
};

export const completePickupOrder = async (id: string) => {
  const response = await protectedApi.patch(`/orders/${id}/status`, {
    status: "completed",
  });
  return response.data;
};

export const updateOrderDeliveries = async (
  id: string,
  deliveryType: string,
  deliveries: OrderDeliveryPayload[]
) => {
  const response = await protectedApi.patch(`/orders/${id}/deliveries`, {
    deliveryType,
    deliveries,
  });
  return response.data;
};
