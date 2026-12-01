const base = 'users'

const getProfile = () => `${base}/profile`
const patchUserProfile = () => `${base}/profile`
const profileImage = () => `${base}/profile/image`

const UserApis = {
  getProfile,
  patchUserProfile,
  profileImage,
}

export default UserApis
