import { IPackagingBalance } from '@/src/interfaces'

// without a customer two rows can have the same name, the proforma number tells them apart
export const packagingBuyer = ({ customerName, proformaId }: IPackagingBalance) =>
  proformaId ? `${customerName} (PR-${String(proformaId).padStart(6, '0')})` : customerName
