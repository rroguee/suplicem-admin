import protectedApi from "./protectedApi";
import { AppNotification } from "@/types/notification";
import { formatTimeAgo } from "@/utils/timeAgo";
import { getApiErrorLogMessage } from "@/utils/errorUtils";

interface RawNotification {
  id: string;
  type?: AppNotification["type"];
  category?: AppNotification["category"];
  actorName?: string;
  actorRole?: string;
  actorAvatar?: string;
  title?: string;
  description?: string;
  createdAt: string;
  isRead?: boolean;
  preview?: AppNotification["preview"];
}

export const notificationsService = {
  async getNotifications(limit = 50): Promise<AppNotification[]> {
    try {
      const response = await protectedApi.get("/notifications", {
        params: { limit },
      });
      const rawList: RawNotification[] = response.data?.notifications || [];

      return rawList.map((n) => ({
        id: n.id,
        type: n.type || "order_created",
        category: n.category || "orders",
        actorName: n.actorName || "Sistema Suplicem",
        actorRole: n.actorRole,
        actorAvatar: n.actorAvatar,
        title: n.title || "",
        description: n.description || "",
        timestamp: n.createdAt,
        timeAgo: formatTimeAgo(n.createdAt),
        isRead: !!n.isRead,
        preview: n.preview,
      }));
    } catch (error: unknown) {
      console.warn("[notificationsService] Error al obtener notificaciones:", getApiErrorLogMessage(error));
      return [];
    }
  },

  async markAsRead(id: string): Promise<void> {
    try {
      await protectedApi.patch(`/notifications/${id}/read`);
    } catch (error: unknown) {
      console.error("[notificationsService] Error en markAsRead:", getApiErrorLogMessage(error));
    }
  },

  async markAllAsRead(): Promise<void> {
    try {
      await protectedApi.patch("/notifications/read-all");
    } catch (error: unknown) {
      console.error("[notificationsService] Error en markAllAsRead:", getApiErrorLogMessage(error));
    }
  },
};
