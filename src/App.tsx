import { AppRouter } from './modules/app/components/AppRouter'
import { AppWrapper } from './modules/app/components/AppWrapper'
import { Layout } from './modules/app/components/Layout'

function App() {

  return (
    <AppWrapper>
      <Layout>
        <AppRouter />
      </Layout>
    </AppWrapper>

  )
}

export default App
