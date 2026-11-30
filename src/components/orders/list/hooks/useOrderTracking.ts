'use client';

import { useState, useEffect, useCallback } from 'react';
import { getOrderTracking } from '@/services/ordersService';

export function useOrderTracking(orderId?: string, orderStatus?: string, isOpen?: boolean) {
  const [orderTracking, setOrderTracking] = useState<any>(null);

  const fetchOrderTrackingData = useCallback(async (id: string) => {
    try {
      const res = await getOrderTracking(id);
      if (res?.success) {
        const nextTracking = res.tracking || res;
        setOrderTracking((prev: any) => {
          const prevLoc = prev?.tracking?.location || prev?.location;
          const nextLoc = nextTracking?.tracking?.location || nextTracking?.location;
          if (
            prevLoc &&
            nextLoc &&
            Number(prevLoc.latitude || prevLoc.lat) === Number(nextLoc.latitude || nextLoc.lat) &&
            Number(prevLoc.longitude || prevLoc.lng) === Number(nextLoc.longitude || nextLoc.lng)
          ) {
            return prev;
          }
          return nextTracking;
        });
      }
    } catch (err) {
      console.error('Error fetching order tracking:', err);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || !orderId) {
      setOrderTracking(null);
      return;
    }

    const terminalStatuses = ['delivered', 'completed', 'canceled', 'rejected'];
    if (orderStatus && terminalStatuses.includes(orderStatus)) return;

    let isTrackingInFlight = false;
    const intervalId = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible' && !isTrackingInFlight) {
        isTrackingInFlight = true;
        Promise.resolve(fetchOrderTrackingData(orderId)).finally(() => {
          isTrackingInFlight = false;
        });
      }
    }, 15_000);

    return () => clearInterval(intervalId);
  }, [isOpen, orderId, orderStatus, fetchOrderTrackingData]);

  return {
    orderTracking,
    setOrderTracking,
    fetchOrderTrackingData,
  };
}
