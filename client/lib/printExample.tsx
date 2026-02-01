import React from 'react';
import { Button, View } from 'react-native';
import printClientReport from './printClientReport';
import type { PatientRecord } from '../types/reportTypes';

type Props = {
  data: PatientRecord;
};

export default function PrintExample({ data }: Props) {
  const onPrint = async () => {
    try {
      // detailed mode and share dialog
      const res = await printClientReport(data, { mode: 'detailed', share: true });
      console.log('PDF generated:', res.uri);
    } catch (e) {
      console.error('Print failed', e);
      alert('Failed to print report');
    }
  };

  return (
    <View>
      <Button title="Print Client Report" onPress={onPrint} />
    </View>
  );
}
