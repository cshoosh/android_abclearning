import { requireOptionalNativeModule } from 'expo';
export default requireOptionalNativeModule<{ consumeCounts(enabled: boolean): Promise<{ native_crash: number; anr: number }> }>('AggregateCrashes');
