import React from "react";
import {
  TaskIcon,
  BoxIcon,
  CalenderIcon,
  GroupIcon,
  PieChartIcon,
  GridIcon,
  PlugInIcon,
} from "../../icons/index";

export type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

export const navItems: NavItem[] = [
  { icon: <GridIcon />, name: "Ventas", path: "/admin" },
  {
    name: "Órdenes",
    icon: <TaskIcon />,
    subItems: [{ name: "Gestión de Órdenes", path: "/admin/orders", pro: false }],
  },
  {
    name: "Productos",
    icon: <BoxIcon />,
    subItems: [{ name: "Gestión de Productos", path: "/admin/products", pro: false }],
  },
  {
    name: "Usuarios",
    icon: <GroupIcon />,
    subItems: [
      { name: "Gestión de Usuarios", path: "/admin/user", pro: false },
      { name: "Verificación de Cédulas", path: "/admin/user/verifications", pro: false },
    ],
  },
  {
    icon: <PieChartIcon />,
    name: "Gestión de Viajes",
    subItems: [{ name: "Gestion de Viajes", path: "/admin/transports", pro: false }],
  },
  {
    icon: <PlugInIcon />,
    name: "Configuración",
    subItems: [{ name: "Cuentas Bancarias", path: "/admin/settings", pro: false }],
  },
];

export const othersItems: NavItem[] = [
  { icon: <CalenderIcon />, name: "Calendario", path: "/admin/calendar" },
];
