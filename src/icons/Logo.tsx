import { extractFirstLetters } from '@/src/utils/string'

type Props = {
  // the name of the company, its initials are shown while it has no logo
  name: string
  src?: string | null
}

const Logo = ({ name, src }: Props) =>
  src ? (
    <img src={src} alt={name} className="h-12 max-w-full object-contain object-left" />
  ) : (
    <span className="flex h-12 items-center font-poppins text-4xl font-extrabold tracking-wide text-black">
      {extractFirstLetters(name).slice(0, 3)}
    </span>
  )

export default Logo
