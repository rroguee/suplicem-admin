"use client";
import React, { useEffect, useRef, useState, useCallback, useContext } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSidebar, useSidebarHover } from "../context/SidebarContext";
import { AuthContext } from "@/context/authContext";
import { HorizontaLDots } from "../icons/index";
import { Plus } from "lucide-react";
import { navItems, othersItems, NavItem } from "./sidebar/sidebarNavigation";
import { SidebarMenuItem } from "./sidebar/SidebarMenuItem";

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen } = useSidebar();
  const { isHovered, setIsHovered } = useSidebarHover();
  const { user } = useContext(AuthContext);
  const isSeller = user?.userType === "seller";
  const pathname = usePathname();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>({});
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback((path: string) => path === pathname, [pathname]);

  // Filtrar opciones restringidas para vendedores
  const filteredNavItems = navItems.map((item) => {
    if (item.name === "Usuarios" && isSeller) {
      return {
        ...item,
        subItems: item.subItems?.filter(
          (sub) => sub.path !== "/admin/user/verifications"
        ),
      };
    }
    return item;
  });

  useEffect(() => {
    let submenuMatched = false;
    ["main", "others"].forEach((menuType) => {
      const items = menuType === "main" ? filteredNavItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems?.some((subItem) => isActive(subItem.path))) {
          setOpenSubmenu({ type: menuType as "main" | "others", index });
          submenuMatched = true;
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [pathname, isActive, isSeller]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prev) => ({
          ...prev,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prev) =>
      prev && prev.type === menuType && prev.index === index ? null : { type: menuType, index }
    );
  };

  const renderList = (items: NavItem[], menuType: "main" | "others") => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => {
        const key = `${menuType}-${index}`;
        const isOpen = openSubmenu?.type === menuType && openSubmenu?.index === index;
        return (
          <SidebarMenuItem
            key={nav.name}
            nav={nav}
            index={index}
            menuType={menuType}
            isExpanded={isExpanded}
            isHovered={isHovered}
            isMobileOpen={isMobileOpen}
            isOpen={isOpen}
            onToggle={() => handleSubmenuToggle(index, menuType)}
            isActive={isActive}
            submenuRef={(el) => {
              subMenuRefs.current[key] = el;
            }}
            submenuHeight={subMenuHeight[key] || 0}
          />
        );
      })}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isMobileOpen ? "w-[290px]" : isHovered ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="py-6 flex justify-center items-center">
        <Link href="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <Image
                src="/images/logo/logo-suplicem.png"
                alt="Logo"
                width={180}
                height={70}
                priority
                className="dark:hidden h-auto w-auto max-h-16"
              />
              <Image
                src="/images/logo/logo-suplicem-dark.png"
                alt="Logo"
                width={180}
                height={70}
                priority
                className="hidden dark:block h-auto w-auto max-h-16"
              />
            </>
          ) : (
            <>
              <Image
                src="/images/logo/logo-suplicem.png"
                alt="Logo"
                width={48}
                height={48}
                priority
                className="dark:hidden h-auto w-auto max-h-10"
              />
              <Image
                src="/images/logo/logo-suplicem-dark.png"
                alt="Logo"
                width={48}
                height={48}
                priority
                className="hidden dark:block h-auto w-auto max-h-10"
              />
            </>
          )}
        </Link>
      </div>

      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? "Menu" : <HorizontaLDots />}
              </h2>

              <div className="mb-4">
                <Link
                  href="/admin/orders/create"
                  className={`w-full flex items-center justify-center gap-2 rounded-xl bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold shadow-sm transition py-2.5 ${
                    !isExpanded && !isHovered ? "px-2" : "px-4"
                  }`}
                  title="Nuevo Pedido"
                >
                  <Plus className="w-5 h-5 shrink-0" />
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="text-sm font-semibold tracking-wide">Nuevo Pedido</span>
                  )}
                </Link>
              </div>

              {renderList(filteredNavItems, "main")}
            </div>

            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? "Otros" : <HorizontaLDots />}
              </h2>
              {renderList(othersItems, "others")}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
