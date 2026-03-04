'use client';

import { useRouter } from 'next/navigation';
import { SubscriptionProvider, useSubscriptions } from '@/components/SubscriptionStore';
import { SubscriptionModal } from '@/components/SubscriptionModal';

export default function NewPage() {
  return (
    <SubscriptionProvider>
      <NewSubscription />
    </SubscriptionProvider>
  );
}

function NewSubscription() {
  const router = useRouter();
  const { upsert } = useSubscriptions();

  return (
    <div className="p-6">
      <SubscriptionModal
        initial={null}
        onClose={() => router.push('/subscriptions')}
      />
    </div>
  );
}
