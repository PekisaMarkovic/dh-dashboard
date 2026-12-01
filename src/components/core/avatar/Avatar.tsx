import { extractFirstLetters } from '@/src/utils/string'

type Props = {
  name: string
  // public address of the picture, empty = the initials are shown
  src?: string | null
  size?: 'md' | 'lg'
}

const SIZE_CLASS = { md: 'h-10 w-10 text-sm', lg: 'h-28 w-28 text-3xl' }

// the round picture of a user, the initials while there is none
const Avatar = ({ name, src, size = 'md' }: Props) => (
  <div className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 ${SIZE_CLASS[size]}`}>
    {src ? (
      <img src={src} alt={name} className="h-full w-full object-cover" />
    ) : (
      <span className="font-medium text-gray-600">{extractFirstLetters(name)}</span>
    )}
  </div>
)

export default Avatar
