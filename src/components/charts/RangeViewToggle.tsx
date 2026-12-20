import { Segmented } from '@/components/ui/Segmented';
import { type RangeView, useAppStore } from '@/store/useAppStore';

/** Switches every market range chart between box-and-whisker and dots on percentile bands (shared, persisted). */
export function RangeViewToggle() {
  const view = useAppStore((s) => s.rangeView);
  const setView = useAppStore((s) => s.setRangeView);
  return (
    <Segmented<RangeView>
      ariaLabel="Chart view"
      size="sm"
      value={view}
      onChange={setView}
      options={[
        { value: 'whisker', label: 'Whisker', title: 'Box-and-whisker view' },
        { value: 'dots', label: 'Dots', title: 'Pay dots on market percentile bands' },
      ]}
    />
  );
}
