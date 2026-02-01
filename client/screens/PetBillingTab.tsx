import React from 'react';
import BillingTab from './tabs/BillingTab';

export default function PetBillingTab({ route }: any) {
  const petId = route?.params?.petId;
  return <BillingTab petId={petId} />;
}
