import React, { useContext } from "react";
import { AuthContext } from "@/context/authContext";
import type { OrderApprovalOrder } from "@/hooks/useOrderApproval";
import { isAssistedOrder, isAssistedOrderCreator } from "@/utils/orderAssistedUtils";

interface Props {
  order: OrderApprovalOrder;
  onViewReceipt?: () => void;
}

export const OrderApprovalVerificationCard: React.FC<Props> = ({
  order,
  onViewReceipt,
}) => {
  const { user: authUser } = useContext(AuthContext);
  const hasReceipt = Boolean(order.receiptUrl || order.transferReceipt || order.receiptImage);
  const clientName = `${order.userNames || ""} ${order.userLastNames || ""}`.trim() || "Cliente no especificado";
  const showAssistedNotice = isAssistedOrder(order) && !isAssistedOrderCreator(authUser, order);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm mb-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100 dark:border-gray-700 pb-4 mb-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Orden #{order.orderNumber}
            </h2>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {order.deliveryType === "almacen" ? "Retiro en Almacén" : "Entrega a Domicilio"}
            </span>
          </div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-1">
            👤 {clientName}
          </p>
          {showAssistedNotice && (
            <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 text-xs">
              <span className="font-bold text-indigo-700 dark:text-indigo-300">
                🤝 Venta Asistida ({order.createdByRole === "seller" ? "Vendedor" : "Admin"}):
              </span>
              <span className="font-semibold text-gray-900 dark:text-white">
                {order.createdByName || "Personal Autorizado"}
              </span>
              {order.createdByPhone && (
                <a
                  href={`tel:${order.createdByPhone}`}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline ml-1 font-medium"
                >
                  📞 {order.createdByPhone}
                </a>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          {order.userPhone && <span>📞 {order.userPhone}</span>}
          {order.userEmail && <span>✉️ {order.userEmail}</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Método de Pago
          </span>
          <p className="text-base font-bold text-gray-900 dark:text-white mt-0.5">
            {order.paymentMethod === "credit" ? "Pago a Crédito" : "Transferencia Bancaria"}
          </p>
          {order.bankReferenceNumber && (
            <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mt-1">
              Ref. Bancaria: <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{order.bankReferenceNumber}</span>
            </p>
          )}
          {order.paymentMethod === "credit" && order.creditNote && (
            <div className="mt-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
              <span className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase">
                🤝 Condición / Observación del Crédito:
              </span>
              <p className="text-sm text-amber-900 dark:text-amber-200 mt-0.5">
                {order.creditNote}
              </p>
            </div>
          )}
        </div>

        {hasReceipt && onViewReceipt && (
          <div className="sm:text-right">
            <button
              type="button"
              onClick={onViewReceipt}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors border border-blue-200 dark:border-blue-800"
            >
              🧾 Ver Comprobante de Pago
            </button>
          </div>
        )}
      </div>

      {(() => {
        // Limpiar prefijo de referencia bancaria si estuviera concatenado en comentarios
        const cleanComments = order.comments
          ? order.comments.replace(/^Ref Transferencia:\s*[^•\n]+(•\s*)?/i, "").trim()
          : "";

        if (!cleanComments) return null;

        return (
          <div className="mt-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
            <p className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase">
              💬 Comentarios / Instrucciones del Cliente:
            </p>
            <p className="text-sm text-amber-900 dark:text-amber-200 mt-1">
              {cleanComments}
            </p>
          </div>
        );
      })()}
    </div>
  );
};