import { useCallback } from 'react'
import MainButton from '@/src/components/core/buttons/MainButton'

type Props = {
  categoryId: number
  name: string
  disabled: boolean
  onAdd: (categoryId: number) => void
}

// a category that is not picked yet, a click adds it to the end of the list
const AddCategoryButton = ({ categoryId, name, disabled, onAdd }: Props) => {
  const handleClick = useCallback(() => onAdd(categoryId), [onAdd, categoryId])

  return <MainButton text={`+ ${name}`} variant="dashed" size="small" htmlType="button" disabled={disabled} onClick={handleClick} />
}

export default AddCategoryButton
