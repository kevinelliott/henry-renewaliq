'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Subscription } from '@/lib/types';
import { getSubscriptions, upsertSubscription, deleteSubscription } from '@/lib/data';

interface StoreCtx {
  subscriptions: Subscription[];
  upsert: (s: Subscription) => void;
  remove: (id: string) => void;
}

const StoreContext = createContext<StoreCtx | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  useEffect(() => {
    setSubscriptions(getSubscriptions());
  }, []);

  function upsert(s: Subscription) {
    setSubscriptions(upsertSubscription(s));
  }

  function remove(id: string) {
    setSubscriptions(deleteSubscription(id));
  }

  return (
    <StoreContext.Provider value={{ subscriptions, upsert, remove }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useSubscriptions() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('Must be inside SubscriptionProvider');
  return ctx;
}
