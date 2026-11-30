import GeneralLayout from '@/src/layouts/GeneralLayout'
import Home from '@/src/modules/home/Home'

const HomePage = () => (
  <GeneralLayout isBottomHidden>
    <div className="pb-8">
      <Home />
    </div>
  </GeneralLayout>
)

export default HomePage
