import { useLayoutEffect, useRef, useState } from 'react'
import Paragraph from '@/src/components/core/typography/Paragraph'
import Tooltip from '@/src/components/core/tooltip/Tooltip'

/**
 * A text of at most two lines, a longer one ends with "…" and shows the whole text in a tooltip.
 * The tooltip is there only when the text really is cut (it depends on the width of the column).
 */
const ClampedText = ({ text }: { text: string }) => {
  const ref = useRef<HTMLDivElement>(null)
  const [isClamped, setIsClamped] = useState(false)

  // isClamped in the deps: the tooltip wraps the text in a new element, so it is measured again
  useLayoutEffect(() => {
    // the <p> inside Paragraph is the clamped one, not its wrapper
    const paragraph = ref.current?.querySelector('p')
    if (!paragraph) return

    const check = () => setIsClamped(paragraph.scrollHeight > paragraph.clientHeight + 1)
    check()
    const observer = new ResizeObserver(check)
    observer.observe(paragraph)

    return () => observer.disconnect()
  }, [text, isClamped])

  const content = (
    <div ref={ref}>
      <Paragraph text={text} size="sm" color="black" className="line-clamp-2 break-words" />
    </div>
  )

  return isClamped ? <Tooltip text={text} icon={content} isFullWidth position="tooltip__container tooltip__container--below" /> : content
}

export default ClampedText
