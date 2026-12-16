import { StyleSheet } from 'react-native';
import { radius, space } from '../../theme/tokens';

export const drawingControlStyles = StyleSheet.create({
  column: { width: '100%', maxWidth: 360, alignSelf: 'center', gap: space.sm },
  fullButton: { width: '100%', minHeight: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  row: { width: '100%', flexDirection: 'row', alignItems: 'stretch', gap: space.sm },
  halfButton: { flex: 1, minWidth: 0, minHeight: 52, paddingHorizontal: space.sm },
});
