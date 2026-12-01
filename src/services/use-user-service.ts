import { useMemo } from 'react'
import UserApis from '@/src/api/user'
import { useApi } from '@/src/hooks/use-api'
import { User } from '@/src/interfaces'

type UpdateProfileBody = {
  language?: string
  phoneNumber?: string | null
  dateOfBirth?: string | null
}

export const useUserService = () => {
  const api = useApi()

  return useMemo(() => {
    const getProfile = async () => {
      const { data } = await api.get<User>(UserApis.getProfile())

      return data
    }

    const updateProfile = async (body: UpdateProfileBody) => {
      const { data } = await api.patch<User>(UserApis.patchUserProfile(), body)

      return data
    }

    const uploadProfileImage = async (file: File) => {
      const body = new FormData()
      body.append('file', file)
      // the api sends json by default, which would turn the form data into json and lose the file
      const { data } = await api.put<User>(UserApis.profileImage(), body, { headers: { 'Content-Type': 'multipart/form-data' } })

      return data
    }

    const deleteProfileImage = async () => {
      const { data } = await api.delete<User>(UserApis.profileImage())

      return data
    }

    return { getProfile, updateProfile, uploadProfileImage, deleteProfileImage }
  }, [api])
}
