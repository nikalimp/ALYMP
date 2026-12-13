"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { CatalogItemSummary } from "../search-modal";
import { useCart } from "./cart-context";

const CartDrawer = dynamic(() => import("./cart-drawer").then((module) => module.CartDrawer));

export function LazyCartDrawer({ catalog }: { catalog: CatalogItemSummary[] }) {
  const { isOpen } = useCart();
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (isOpen) setHasOpened(true);
  }, [isOpen]);

  return isOpen || hasOpened ? <CartDrawer catalog={catalog} /> : null;
}
