import { PropsWithChildren, useCallback } from 'react'
import Modal from 'react-modal'
import { useTranslation } from 'react-i18next'
import IconButton from '@/src/components/core/buttons/IconButton'
import { ICONS } from '@/src/components/core/icons/paths'
import { ModalEnums } from '@/src/enum'
import { useAppDispatch, useAppSelector } from '@/src/state/redux-hooks/reduxHooks'
import { useMediaQuery } from '@/src/hooks/use-media-query'
import { removeModal, selectModal } from '@/src/state/shared/modal'

export type ModalVariant = 'new' | 'old'

const customStyles = {
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    maxWidth: '800px',
    maxHeight: '90vh',
    minWidth: 354,
    zIndex: '999',
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.30)', // Adjust the opacity as needed
    zIndex: '999',
  },
}

const customStylesNewVariant = {
  content: {
    padding: 0,
  },
}

// on a phone the window takes the whole width (with a small margin) and has less padding
const phoneStyles = {
  content: {
    width: 'calc(100% - 1.5rem)',
    minWidth: 0,
    padding: '16px',
    maxHeight: '92dvh',
  },
}

const getCustomStyles = (variant: ModalVariant, isPhone: boolean) => ({
  ...customStyles,
  content: {
    ...customStyles.content,
    ...(variant === 'new' ? customStylesNewVariant.content : undefined),
    ...(isPhone ? phoneStyles.content : undefined),
  },
})

type Props = {
  variant?: ModalVariant
  // for a window opened over another one: closes only itself, not the one in the store
  onClose?: () => void
}

const ModalConfiguration = ({ variant = 'old', onClose, children }: PropsWithChildren<Props>) => {
  const dispatch = useAppDispatch()
  const { t } = useTranslation(['g'])
  const isPhone = useMediaQuery('(max-width: 767px)')
  const { modal } = useAppSelector(selectModal)
  const styles = getCustomStyles(variant, isPhone)
  // a short modal with a select: the open list goes over the edge instead of being cut off
  const isOverflowVisible = modal === ModalEnums.VARIANT || modal === ModalEnums.PURCHASE_UPLOAD

  const handleClose = useCallback(() => {
    if (onClose) onClose()
    else dispatch(removeModal())
  }, [onClose])

  Modal.setAppElement('#root')
  return (
    <Modal
      isOpen
      onRequestClose={handleClose}
      style={isOverflowVisible ? { ...styles, content: { ...styles.content, overflow: 'visible' } } : styles}
    >
      {/* a long modal on a phone has its buttons far down, the X is always at hand */}
      <div className="sticky top-0 z-10 float-right ml-3">
        <IconButton label={t('g:button.close')} icon={ICONS.close} onClick={handleClose} />
      </div>
      {children}
    </Modal>
  )
}

export default ModalConfiguration
