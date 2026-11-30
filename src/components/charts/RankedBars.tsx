import Paragraph from '@/src/components/core/typography/Paragraph'

type Row = { key: string | number; label: string; value: number }

type Props = {
  rows: Row[]
  color: string
  formatValue: (value: number) => string
}

// a top list: the place, the name (cut when long, the whole name on hover), the value and a bar as long as its share of the first
const RankedBars = ({ rows, color, formatValue }: Props) => {
  const max = Math.max(...rows.map((row) => row.value), 0)

  return (
    <ol className="flex flex-col gap-4">
      {rows.map((row, index) => (
        <li key={row.key} className="flex items-center gap-3">
          <span className="font-poppins flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-light-grey-transparent text-xs font-medium text-grey">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-poppins truncate text-sm text-black" title={row.label}>
                {row.label}
              </span>
              <Paragraph text={formatValue(row.value)} size="sm" color="black" weight="semibold" noWrap />
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-light-grey-alt/40">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${max ? (row.value / max) * 100 : 0}%`, backgroundColor: color }}
              />
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

export default RankedBars
