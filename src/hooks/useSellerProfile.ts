import { useState, useEffect, useCallback } from "react";
import { getUserById, getUsers, assignClientSeller, User } from "@/services/usersService";
import { getOrders } from "@/services/ordersService";
import { DashboardOrder } from "@/services/dashboardService";
import { getApiErrorMessage } from "@/utils/errorUtils";

export const useSellerProfile = (sellerId: string | null) => {
  const [seller, setSeller] = useState<User | null>(null);
  const [allSellers, setAllSellers] = useState<User[]>([]);
  const [clients, setClients] = useState<User[]>([]);
  const [orders, setOrders] = useState<DashboardOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!sellerId) {
      setError("ID de vendedor no proporcionado.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [sellerRes, sellersRes, clientsRes, ordersRes] = await Promise.all([
        getUserById(sellerId),
        getUsers({ userType: "seller", status: "active" }),
        getUsers({ userType: "client", sellerId }),
        getOrders({ sellerId }),
      ]);

      const currentSeller: User | undefined = sellerRes?.user;

      if (!currentSeller || currentSeller.userType !== "seller") {
        setError("Vendedor no encontrado.");
        setLoading(false);
        return;
      }

      setSeller(currentSeller);
      setAllSellers(sellersRes?.users || []);
      setClients(clientsRes?.users || []);

      const allOrdersList: DashboardOrder[] = ordersRes?.orders || ordersRes || [];
      setOrders(allOrdersList);
    } catch (err: unknown) {
      console.error("Error al cargar perfil de vendedor:", err);
      setError("Error al cargar la información del vendedor.");
    } finally {
      setLoading(false);
    }
  }, [sellerId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Métricas acumuladas del vendedor
  const validOrders = orders.filter(
    (o) => o.status !== "cancelled" && o.status !== "rejected"
  );

  const totalBilled = validOrders.reduce((acc, o) => {
    const orderSum = (o.items || []).reduce(
      (sum: number, it) =>
        sum + (it.subtotal || (it.quantity || 0) * (it.unitPrice || 0) || 0),
      0
    );
    return acc + orderSum;
  }, 0);

  const totalTons = validOrders.reduce((acc, o) => {
    if (typeof o.totalTons === "number") return acc + o.totalTons;
    const cementBags = (o.items || [])
      .filter(
        (it) =>
          it.unit === "fundas" ||
          (it.name || "").toLowerCase().includes("cemento")
      )
      .reduce((s: number, it) => s + (it.quantity || 0), 0);
    return acc + Number((cementBags * 0.0425).toFixed(2));
  }, 0);

  const handleReassignClient = async (
    clientUid: string,
    targetSellerId: string | null
  ) => {
    try {
      await assignClientSeller(clientUid, targetSellerId);
      await loadData();
      return { success: true };
    } catch (e: unknown) {
      return {
        success: false,
        message: getApiErrorMessage(e, "Error al reasignar"),
      };
    }
  };

  return {
    seller,
    allSellers,
    clients,
    orders,
    loading,
    error,
    metrics: {
      totalBilled,
      totalTons: Number(totalTons.toFixed(2)),
      clientsCount: clients.length,
      ordersCount: orders.length,
    },
    handleReassignClient,
    reload: loadData,
  };
};
