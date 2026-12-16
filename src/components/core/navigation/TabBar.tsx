import { useCallback } from 'react'
import TabButton from '@/src/components/core/navigation/partials/TabButton'

// hasWarning: a small dot on the tab (something on it is missing)
type Tab<T extends string> = { id: T; label: string; hasWarning?: boolean }

type Props<T extends string> = {
  tabs: Tab<T>[]
  active: T
  onChange: (id: T) => void
  // for screen readers
  label: string
}

type TabItemProps<T extends string> = { tab: Tab<T>; isActive: boolean; onSelect: (id: T) => void }

const TabItem = <T extends string>({ tab, isActive, onSelect }: TabItemProps<T>) => {
  const handleClick = useCallback(() => onSelect(tab.id), [onSelect, tab.id])

  return <TabButton label={tab.label} isActive={isActive} hasWarning={tab.hasWarning} onClick={handleClick} />
}

/**
 * Tabs of one page (the page itself does not change, only what is shown under the tabs).
 * On a narrow screen the tabs scroll sideways.
 */
const TabBar = <T extends string>({ tabs, active, onChange, label }: Props<T>) => (
  <div role="tablist" aria-label={label} className="flex gap-x-1 overflow-x-auto overflow-y-hidden border-b-1 border-b-light-grey-alt border-solid">
    {tabs.map((tab) => (
      <TabItem key={tab.id} tab={tab} isActive={tab.id === active} onSelect={onChange} />
    ))}
  </div>
)

export default TabBar
