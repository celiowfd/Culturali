import { useEffect, useId, useRef, useState } from 'react';
import type { ElementType, FocusEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export interface NavSubmenuItem {
  label: string;
  description?: string;
  icon: ElementType;
  href?: string;
}

export interface NavSubmenu {
  title: string;
  items: NavSubmenuItem[];
}

export interface NavItem {
  id: string | number;
  label: string;
  href?: string;
  subMenus?: NavSubmenu[];
}

interface DropdownNavigationProps {
  navItems: NavItem[];
  className?: string;
  onSelect?: (item: NavItem | NavSubmenuItem) => void;
}

type MenuId = string | number | null;

const controlClassName =
  'relative flex items-center justify-center gap-1 rounded-pill px-4 py-1.5 font-body text-body-sm text-muted transition-colors duration-300 hover:text-ivory focus-visible:text-ivory';

export function DropdownNavigation({ navItems, className = '', onSelect }: DropdownNavigationProps) {
  const baseId = useId().replace(/[:]/g, '');
  const rootRef = useRef<HTMLElement>(null);
  const [openMenu, setOpenMenu] = useState<MenuId>(null);
  const [hoveredId, setHoveredId] = useState<MenuId>(null);

  useEffect(() => {
    if (openMenu === null) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null);
    };
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };

    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
    };
  }, [openMenu]);

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenMenu(null);
  };

  const handleSelect = (item: NavItem | NavSubmenuItem) => {
    onSelect?.(item);
    setOpenMenu(null);
  };

  return (
    <nav
      ref={rootRef}
      aria-label="Navegação em cascata"
      className={`relative ${className}`}
      onBlur={handleBlur}
    >
      <ul className="flex flex-wrap items-center gap-1">
        {navItems.map((navItem) => {
          const hasSubmenu = Boolean(navItem.subMenus?.length);
          const isOpen = openMenu === navItem.id;
          const isHovered = hoveredId === navItem.id;
          const menuId = `${baseId}-menu-${navItem.id}`;

          const hoverPill = (
            <AnimatePresence>
              {(isHovered || isOpen) && (
                <motion.span
                  aria-hidden="true"
                  layoutId={`${baseId}-hover-pill`}
                  className="absolute inset-0 rounded-pill border border-gold/20 bg-gold/10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                />
              )}
            </AnimatePresence>
          );

          return (
            <li
              key={navItem.id}
              className="relative"
              onPointerEnter={(event) => {
                if (hasSubmenu && event.pointerType === 'mouse') setOpenMenu(navItem.id);
              }}
              onPointerLeave={(event) => {
                if (hasSubmenu && event.pointerType === 'mouse') setOpenMenu(null);
              }}
            >
              {hasSubmenu ? (
                <button
                  type="button"
                  className={controlClassName}
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  aria-controls={menuId}
                  onClick={() => setOpenMenu(navItem.id)}
                  onMouseEnter={() => setHoveredId(navItem.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  {hoverPill}
                  <span className="relative z-10">{navItem.label}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`relative z-10 h-4 w-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
              ) : (
                <a
                  href={navItem.href ?? '#'}
                  className={controlClassName}
                  onMouseEnter={() => setHoveredId(navItem.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={(event) => {
                    if (!navItem.href || navItem.href === '#') event.preventDefault();
                    handleSelect(navItem);
                  }}
                >
                  {hoverPill}
                  <span className="relative z-10">{navItem.label}</span>
                </a>
              )}

              <AnimatePresence>
                {isOpen && navItem.subMenus && (
                  <div className="absolute left-0 top-full z-50 pt-2">
                    <motion.div
                      id={menuId}
                      role="menu"
                      aria-label={navItem.label}
                      className="glass-strong w-max max-w-[calc(100vw-2rem)] rounded-md border border-ivory/10 p-4 shadow-2xl md:max-w-[56rem]"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                    >
                      <div className="flex flex-wrap gap-8">
                        {navItem.subMenus.map((submenu) => (
                          <div key={submenu.title} className="min-w-44 flex-1">
                            <h3 className="mb-4 font-label text-label-sm uppercase tracking-[0.16em] text-muted">
                              {submenu.title}
                            </h3>
                            <ul className="space-y-4">
                              {submenu.items.map((subItem) => {
                                const Icon = subItem.icon;
                                return (
                                  <li key={subItem.label}>
                                    <a
                                      role="menuitem"
                                      href={subItem.href ?? '#'}
                                      className="group -m-1 flex items-start gap-3 rounded-sm p-1 transition-colors hover:bg-ivory/5"
                                      onClick={(event) => {
                                        if (!subItem.href || subItem.href === '#') event.preventDefault();
                                        handleSelect(subItem);
                                      }}
                                    >
                                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-ivory/10 bg-midnight/60 text-gold-light transition-colors group-hover:border-gold/40 group-hover:bg-gold/10">
                                        <Icon aria-hidden="true" className="h-5 w-5" />
                                      </span>
                                      <span className="leading-5">
                                        <span className="block font-label text-sm font-medium text-ivory">
                                          {subItem.label}
                                        </span>
                                        {subItem.description && (
                                          <span className="block font-body text-label-sm text-muted transition-colors group-hover:text-ivory/90">
                                            {subItem.description}
                                          </span>
                                        )}
                                      </span>
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
