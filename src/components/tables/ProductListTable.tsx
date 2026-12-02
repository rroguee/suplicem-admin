"use client";

import React, { useState, useEffect, useCallback, useContext } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/authContext";
import Button from "@/components/ui/button/Button";
import Pagination from "./Pagination";
import { PlusIcon, PencilIcon, TrashBinIcon } from "@/icons";
import { ChevronDown, Package } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { useConfirmDelete } from "../interactions/useDeleteForm";
import { formatCurrency } from "../interactions/formatCurrency";
import { getProducts, deleteProduct } from "@/services/productsService";
import { extractProductLots } from "./productLotUtils";
import { ProductLotPricesCell } from "./ProductLotPricesCell";
import { ProductLotSchedulePanel } from "./ProductLotSchedulePanel";

interface Product {
  id: string | number;
  name: string;
  unit: string;
  price: number | string;
  lotSize?: number;
  lotPrice?: number;
  lotPrices?: Record<string, number>;
  manualLotPrices?: Record<string, number>;
  image?: string;
  imageUrl?: string;
  weightKg?: number;
}

const ProductListTable = () => {
  const router = useRouter();
  const { user: authUser } = useContext(AuthContext);
  const isSeller = authUser?.userType === "seller";

  const [products, setProducts] = useState<Product[]>([]);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 1;

  const toggleExpand = (productId: string | number) => {
    const key = String(productId);
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const fetchProducts = useCallback(async () => {
    try {
      const productsResponse = await getProducts();
      setProducts(productsResponse?.products || []);
    } catch (error) {
      console.error("[fetchProducts] Error al obtener productos:", error);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const {
    isConfirmOpen,
    requestDelete,
    confirmDelete,
    cancelDelete,
    isDeleting,
  } = useConfirmDelete<Product>({
    items: products,
    setItems: setProducts,
    onDelete: async (product) => {
      await deleteProduct(product.id);
    },
  });

  return (
    <div className="space-y-4">
      {!isSeller && (
        <div className="flex justify-end">
          <Button
            size="md"
            variant="primary"
            startIcon={<PlusIcon />}
            onClick={() => router.push("/admin/products/form")}
          >
            Nuevo Producto
          </Button>
        </div>
      )}

      <Modal
        isOpen={isConfirmOpen}
        onClose={cancelDelete}
        className="max-w-md p-4"
      >
        <div>
          <h4 className="text-lg font-semibold mb-4">¿Eliminar producto?</h4>
          <p className="mb-6 text-sm text-gray-600 dark:text-gray-300">
            Esta acción no se puede deshacer.
          </p>
          <div className="flex justify-end gap-3">
            <Button size="sm" variant="outline" onClick={cancelDelete} disabled={isDeleting}>
              Cancelar
            </Button>
            <Button size="sm" variant="outline" onClick={confirmDelete} disabled={isDeleting}>
              {isDeleting ? "Eliminando..." : "Eliminar"}
            </Button>
          </div>
        </div>
      </Modal>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700/80 dark:bg-gray-800 shadow-xs">
        <div className="max-w-full overflow-x-auto">
          <div className="min-w-[920px]">
            <Table>
              <TableHeader className="border-b border-gray-100 dark:border-gray-700">
                <TableRow>
                  <TableCell isHeader className="px-5 py-3 text-start text-theme-xs text-gray-500 dark:text-gray-400 font-medium">
                    Nombre
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs text-gray-500 dark:text-gray-400 font-medium">
                    Unidad
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs text-gray-500 dark:text-gray-400 font-medium">
                    Precio Unitario
                  </TableCell>
                  <TableCell isHeader className="px-4 py-3 text-start text-theme-xs text-gray-500 dark:text-gray-400 font-medium">
                    Precios por Lote
                  </TableCell>
                  <TableCell isHeader className="px-5 py-3 text-end text-theme-xs text-gray-500 dark:text-gray-400 font-medium">
                    Acciones
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
                {products.map((product) => {
                  const unitPrice = Number(product.price) || 0;
                  const lots = extractProductLots(product);
                  const isExpanded = expandedIds.has(String(product.id));

                  return (
                    <React.Fragment key={product.id}>
                      <TableRow className={isExpanded ? "bg-gray-50/50 dark:bg-white/[0.02]" : undefined}>
                        <TableCell className="px-5 py-4 text-start">
                          <div className="flex items-center gap-3.5">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 p-1 flex items-center justify-center dark:border-gray-800 dark:bg-gray-800/50">
                              {product.imageUrl || product.image ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={product.imageUrl || product.image}
                                  alt={product.name}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <Package className="h-5 w-5 text-gray-400" />
                              )}
                            </div>
                            <div>
                              <span className="block text-theme-sm font-semibold text-gray-800 dark:text-white/90">
                                {product.name}
                              </span>
                              <span className="text-[11px] text-gray-400">ID: {String(product.id).slice(0, 6)}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-start text-theme-sm text-gray-500">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{product.unit}</span>
                          {product.weightKg ? (
                            <span className="block text-xs tabular-nums text-gray-400">{product.weightKg} kg/u</span>
                          ) : null}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-start text-theme-sm font-semibold tabular-nums text-gray-800 dark:text-white/90">
                          {formatCurrency(unitPrice)}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-start">
                          <ProductLotPricesCell
                            lots={lots}
                            unit={product.unit}
                            isExpanded={isExpanded}
                            onToggleExpand={() => toggleExpand(product.id)}
                          />
                        </TableCell>
                        <TableCell className="px-5 py-4 text-end">
                          <div className="flex items-center justify-end gap-2">
                            {lots.length > 0 && (
                              <button
                                type="button"
                                onClick={() => toggleExpand(product.id)}
                                aria-expanded={isExpanded}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60 ${
                                  isExpanded
                                    ? "border-orange-500/50 bg-orange-500/12 text-orange-600 dark:border-orange-400/40 dark:bg-orange-500/15 dark:text-orange-300"
                                    : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-white/[0.1] dark:bg-white/[0.03] dark:text-gray-200 dark:hover:bg-white/[0.07]"
                                }`}
                              >
                                <span>{isExpanded ? "Ocultar" : `Ver lotes (${lots.length})`}</span>
                                <ChevronDown
                                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                            )}
                            {!isSeller && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  startIcon={<PencilIcon />}
                                  onClick={() => router.push(`/admin/products/form?id=${product.id}`)}
                                >
                                  Editar
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  startIcon={<TrashBinIcon />}
                                  onClick={() => requestDelete(product)}
                                >
                                  Eliminar
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>

                      {isExpanded && (
                        <TableRow>
                          <TableCell colSpan={5} className="p-0">
                            <ProductLotSchedulePanel
                              productName={product.name}
                              unit={product.unit}
                              unitPrice={unitPrice}
                              lots={lots}
                            />
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>
    </div>
  );
};

export default ProductListTable;
