import * as Yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'

// at most what the customer owes
export const packagingReturnValidation = (owed: number) =>
  yupResolver(
    Yup.object({
      quantity: Yup.number().typeError('quantity').required('quantity').integer('quantity').min(1, 'quantity').max(owed, 'quantity'),
    }),
  )
