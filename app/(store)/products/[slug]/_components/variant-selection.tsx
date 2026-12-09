"use client";

import { createContext, useContext, useState } from "react";

type VariantSelection = {
  variantId: string | null;
  setVariantId: (id: string) => void;
};

const VariantSelectionContext = createContext<VariantSelection | null>(null);

/** Shares the shopper's chosen size between the purchase panel and the gallery. */
export function VariantSelectionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [variantId, setVariantId] = useState<string | null>(null);
  return (
    <VariantSelectionContext.Provider value={{ variantId, setVariantId }}>
      {children}
    </VariantSelectionContext.Provider>
  );
}

export const useVariantSelection = () => useContext(VariantSelectionContext);
