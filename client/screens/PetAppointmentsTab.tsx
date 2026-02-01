import React from 'react';
import AppointmentsTab from './tabs/AppointmentsTab';

type Props = { petId?: string };

export default function PetAppointmentsTab({ petId }: Props) {
  return <AppointmentsTab petId={petId} />;
}
