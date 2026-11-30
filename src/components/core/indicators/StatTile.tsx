import Paragraph from '@/src/components/core/typography/Paragraph'

type Props = {
  label: string
  value: string
  // the color of the dot, the same as in the chart next to it
  color: string
  hint?: string
}

// one number with its name, e.g. a sum above or next to a chart
const StatTile = ({ label, value, color, hint }: Props) => (
  <div className="rounded-sm border-1 border-solid border-light-grey-alt px-4 py-3">
    <div className="flex items-center gap-2">
      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <Paragraph text={label} size="sm" color="grey" />
    </div>
    <Paragraph text={value} size="2xl" color="black" weight="semibold" className="mt-1.5" noWrap />
    {hint && <Paragraph text={hint} size="xs" color="grey" className="mt-0.5" />}
  </div>
)

export default StatTile
