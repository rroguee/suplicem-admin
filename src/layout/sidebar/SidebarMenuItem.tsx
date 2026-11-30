"use client";
import React from "react";
import Link from "next/link";
import { ChevronDownIcon } from "../../icons/index";
import { NavItem } from "./sidebarNavigation";

interface SidebarMenuItemProps {
  nav: NavItem;
  index: number;
  menuType: "main" | "others";
  isExpanded: boolean;
  isHovered: boolean;
  isMobileOpen: boolean;
  isOpen: boolean;
  onToggle: () => void;
  isActive: (path: string) => boolean;
  submenuRef: (el: HTMLDivElement | null) => void;
  submenuHeight: number;
}

export const SidebarMenuItem: React.FC<SidebarMenuItemProps> = ({
  nav,
  isExpanded,
  isHovered,
  isMobileOpen,
  isOpen,
  onToggle,
  isActive,
  submenuRef,
  submenuHeight,
}) => {
  const showText = isExpanded || isHovered || isMobileOpen;

  if (nav.subItems) {
    return (
      <li>
        <button
          onClick={onToggle}
          className={`menu-item group ${
            isOpen ? "menu-item-active" : "menu-item-inactive"
          } cursor-pointer ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"}`}
        >
          <span className={isOpen ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
            {nav.icon}
          </span>
          {showText && <span className="menu-item-text">{nav.name}</span>}
          {showText && (
            <ChevronDownIcon
              className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-brand-300" : ""
              }`}
            />
          )}
        </button>

        {showText && (
          <div
            ref={submenuRef}
            className="overflow-hidden transition-all duration-300"
            style={{ height: isOpen ? `${submenuHeight}px` : "0px" }}
          >
            <ul className="mt-2 space-y-1 ml-9">
              {nav.subItems.map((subItem) => (
                <li key={subItem.name}>
                  <Link
                    href={subItem.path}
                    className={`menu-dropdown-item ${
                      isActive(subItem.path)
                        ? "menu-dropdown-item-active"
                        : "menu-dropdown-item-inactive"
                    }`}
                  >
                    {subItem.name}
                    {(subItem.new || subItem.pro) && (
                      <span className="flex items-center gap-1 ml-auto">
                        <span
                          className={`ml-auto menu-dropdown-badge ${
                            isActive(subItem.path)
                              ? "menu-dropdown-badge-active"
                              : "menu-dropdown-badge-inactive"
                          }`}
                        >
                          {subItem.new ? "new" : "pro"}
                        </span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </li>
    );
  }

  if (!nav.path) return null;

  return (
    <li>
      <Link
        href={nav.path}
        className={`menu-item group ${
          isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
        } ${!isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"}`}
      >
        <span className={isActive(nav.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"}>
          {nav.icon}
        </span>
        {showText && <span className="menu-item-text">{nav.name}</span>}
      </Link>
    </li>
  );
};
