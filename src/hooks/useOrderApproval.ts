import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getOrderDetail, approveOrder } from "@/services/ordersService";
import { splitOrderTrips } from "@/services/tripsService";
import { getUsers, User } from "@/services/usersService";
import type { TruckTripItem } from "../components/orders/approval/TripTruckRow";
import { Address } from "@/components/orders/list/types";
import { getApiErrorMessage } from "@/utils/errorUtils";
import type { AssistedOrderLike } from "@/utils/orderAssistedUtils";

interface ApprovalOrderItem {
  name?: string;
  quantity?: number;
  unit?: string;
}

export interface ApprovalDelivery {
  id?: string;
  address?: Address;
  quantity?: number;
  totalTons?: number;
  unit?: string;
}

export interface OrderApprovalOrder extends AssistedOrderLike {
  id: string;
  orderNumber: number;
  deliveryType: string;
  items?: ApprovalOrderItem[];
  deliveries?: ApprovalDelivery[];
  deliveryAddress?: Address;
  totalTons?: number;
  pendingBalance?: number;
  comments?: string;
  userNames?: string;
  userLastNames?: string;
  userPhone?: string;
  userEmail?: string;
  paymentMethod?: string;
  creditNote?: string;
  receiptUrl?: string;
  transferReceipt?: string;
  receiptImage?: string;
  bankReferenceNumber?: string;
}

export interface DeliveryPlanState {
  id?: string;
  index: number;
  addressDescription: string;
  recipientName?: string;
  destinationAddress?: Address;
  quantityFundas: number;
  totalTons: number;
  trucks: TruckTripItem[];
}

export function useOrderApproval(orderId: string) {
  const router = useRouter();
  const [order, setOrder] = useState<OrderApprovalOrder | null>(null);
  const [drivers, setDrivers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deliveriesPlan, setDeliveriesPlan] = useState<DeliveryPlanState[]>([]);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [orderRes, usersRes] = await Promise.all([
          getOrderDetail(orderId),
          getUsers({ userType: "driver" }),
        ]);

        const orderData: OrderApprovalOrder = orderRes.order || orderRes.data || orderRes;
        setOrder(orderData);

        const allUsers = Array.isArray(usersRes) ? usersRes : usersRes.users || [];
        setDrivers(allUsers);

        const rawDeliveries: ApprovalDelivery[] = orderData.deliveries && orderData.deliveries.length > 0
          ? orderData.deliveries
          : [
              {
                id: "del-main",
                address: orderData.deliveryAddress,
                quantity: orderData.items?.[0]?.quantity || 0,
                unit: orderData.items?.[0]?.unit || "fundas",
              },
            ];

        const orderTotalTons = Number(orderData.totalTons || orderData.pendingBalance) || 0;
        const totalDeliveriesQty = rawDeliveries.reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);

        const initialPlan: DeliveryPlanState[] = rawDeliveries.map((del, idx) => {
          const qtyFundas = Number(del.quantity) || 0;

          // Las toneladas provienen del backend (del.totalTons u orderTotalTons oficial)
          let tons = Number(del.totalTons) || 0;
          if (!tons && orderTotalTons > 0) {
            if (rawDeliveries.length === 1) {
              tons = orderTotalTons;
            } else if (totalDeliveriesQty > 0) {
              tons = Number(((orderTotalTons * qtyFundas) / totalDeliveriesQty).toFixed(2));
            }
          }

          const addressDesc = del.address?.description || "Dirección de orden";

          const truckCount = Math.max(1, Math.ceil(tons / 21));
          const tonsPerTruck = Number((tons / truckCount).toFixed(2));

          const trucks: TruckTripItem[] = Array.from({ length: truckCount }, (_, tIdx) => ({
            id: `truck-${idx}-${tIdx}-${Date.now()}`,
            totalTons:
              tIdx === truckCount - 1
                ? Number((tons - tonsPerTruck * (truckCount - 1)).toFixed(2))
                : tonsPerTruck,
            deliveryId: del.id,
          }));

          return {
            id: del.id,
            index: idx,
            addressDescription: addressDesc,
            recipientName: del.address?.recipientName,
            destinationAddress: del.address,
            quantityFundas: qtyFundas,
            totalTons: tons,
            trucks,
          };
        });

        setDeliveriesPlan(initialPlan);
      } catch (err: unknown) {
        console.error("Error al cargar datos de aprobación:", err);
        setErrorMessage("No se pudo cargar la información de la orden.");
      } finally {
        setLoading(false);
      }
    }

    if (orderId) loadData();
  }, [orderId]);

  const handleUpdateTruckTons = (delIdx: number, truckId: string, tons: number) => {
    setDeliveriesPlan((prev) =>
      prev.map((del, i) =>
        i !== delIdx ? del : {
          ...del,
          trucks: del.trucks.map((t) => (t.id === truckId ? { ...t, totalTons: tons } : t)),
        }
      )
    );
  };

  const handleAddTruck = (delIdx: number) => {
    setDeliveriesPlan((prev) =>
      prev.map((del, i) => {
        if (i !== delIdx) return del;
        const newCount = del.trucks.length + 1;
        const tonsPerTruck = Number((del.totalTons / newCount).toFixed(2));
        let allocated = 0;
        const updatedTrucks = del.trucks.map((t) => {
          allocated += tonsPerTruck;
          return { ...t, totalTons: tonsPerTruck };
        });
        const lastTons = Number((del.totalTons - allocated).toFixed(2));
        const newTruck: TruckTripItem = {
          id: `truck-${delIdx}-${del.trucks.length}-${Date.now()}`,
          totalTons: lastTons,
          deliveryId: del.id,
        };
        return {
          ...del,
          trucks: [...updatedTrucks, newTruck],
        };
      })
    );
  };

  const handleRemoveTruck = (delIdx: number, truckId: string) => {
    setDeliveriesPlan((prev) =>
      prev.map((del, i) => {
        if (i !== delIdx || del.trucks.length <= 1) return del;
        const remaining = del.trucks.filter((t) => t.id !== truckId);
        const count = remaining.length;
        const tonsPerTruck = Number((del.totalTons / count).toFixed(2));
        let allocated = 0;
        const redistributed = remaining.map((t, idx) => {
          const tons = idx === count - 1 ? Number((del.totalTons - allocated).toFixed(2)) : tonsPerTruck;
          allocated += tons;
          return { ...t, totalTons: tons };
        });
        return {
          ...del,
          trucks: redistributed,
        };
      })
    );
  };

  const handleSelectDriver = (delIdx: number, truckId: string, driverId: string) => {
    setDeliveriesPlan((prev) =>
      prev.map((del, i) =>
        i !== delIdx ? del : {
          ...del,
          trucks: del.trucks.map((t) =>
            t.id === truckId ? { ...t, driverId: driverId || undefined } : t
          ),
        }
      )
    );
  };

  const handleConfirmApproval = async () => {
    if (!order) return;
    setErrorMessage(null);

    const isPickup = order.deliveryType === "almacen";

    if (!isPickup) {
      for (const del of deliveriesPlan) {
        const planned = del.trucks.reduce((sum, t) => sum + (Number(t.totalTons) || 0), 0);
        if (Math.abs(planned - del.totalTons) > 0.1) {
          setErrorMessage(
            `La Entrega #${del.index + 1} tiene ${planned.toFixed(2)} t planificadas pero requiere ${del.totalTons.toFixed(2)} t. Por favor equilibra los camiones.`
          );
          return;
        }

        // Validación estricta: No se permite bolsa general, todo camión requiere conductor
        const unassignedTruckIdx = del.trucks.findIndex((t) => !t.driverId || !t.driverId.trim());
        if (unassignedTruckIdx !== -1) {
          setErrorMessage(
            `El Camión #${unassignedTruckIdx + 1} de la Entrega #${del.index + 1} no tiene conductor asignado. Debes asignar todos los camiones a un chofer.`
          );
          return;
        }
      }
    }

    const allTrips = isPickup
      ? []
      : deliveriesPlan.flatMap((del) =>
          del.trucks.map((truck, tIdx) => ({
            totalTons: Number(truck.totalTons.toFixed(2)),
            driverId: truck.driverId,
            deliveryId: del.id,
            destinationAddress: del.destinationAddress,
            comments: `Viaje Camión #${tIdx + 1} para Entrega #${del.index + 1} (${del.addressDescription})`,
          }))
        );

    try {
      setSaving(true);
      await approveOrder(order.id);
      if (!isPickup) {
        await splitOrderTrips(order.id, allTrips);
      }

      setSuccessMessage(
        isPickup
          ? "¡Orden de retiro en almacén aprobada exitosamente!"
          : "¡Orden aprobada y viajes de camiones generados exitosamente!"
      );
      setTimeout(() => {
        router.push("/admin/orders");
      }, 1500);
    } catch (err: unknown) {
      console.error("Error al aprobar orden y generar viajes:", err);
      setErrorMessage(getApiErrorMessage(err, "Error al procesar la aprobación."));
    } finally {
      setSaving(false);
    }
  };

  return {
    order,
    drivers,
    loading,
    saving,
    errorMessage,
    successMessage,
    deliveriesPlan,
    isReceiptModalOpen,
    setIsReceiptModalOpen,
    handleAddTruck,
    handleRemoveTruck,
    handleUpdateTruckTons,
    handleSelectDriver,
    handleConfirmApproval,
  };
}
