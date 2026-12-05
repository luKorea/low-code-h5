import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'grapesjs/dist/css/grapes.min.css'
// Arco 按需样式：只引入用到的组件（每个入口自含依赖链，体积远小于全量 arco.css）
import '@arco-design/web-react/es/ConfigProvider/style/css'
import '@arco-design/web-react/es/Spin/style/css'
import '@arco-design/web-react/es/Layout/style/css'
import '@arco-design/web-react/es/Menu/style/css'
import '@arco-design/web-react/es/Button/style/css'
import '@arco-design/web-react/es/Input/style/css'
import '@arco-design/web-react/es/Space/style/css'
import '@arco-design/web-react/es/Tooltip/style/css'
import '@arco-design/web-react/es/Tabs/style/css'
import '@arco-design/web-react/es/Message/style/css'
import '@arco-design/web-react/es/Dropdown/style/css'
import '@arco-design/web-react/es/Typography/style/css'
import '@arco-design/web-react/es/Select/style/css'
import '@arco-design/web-react/es/Radio/style/css'
import '@arco-design/web-react/es/Tag/style/css'
import '@arco-design/web-react/es/Modal/style/css'
import '@arco-design/web-react/es/Empty/style/css'
import '@arco-design/web-react/es/Table/style/css'
import '@arco-design/web-react/es/Popconfirm/style/css'
import '@arco-design/web-react/es/Badge/style/css'
import '@arco-design/web-react/es/Switch/style/css'
import '@arco-design/web-react/es/Slider/style/css'
import '@arco-design/web-react/es/Pagination/style/css'
import { Message } from '@arco-design/web-react'
import './index.css'
import './styles/studio2.css'
import App from './App'

Message.config({ maxCount: 2, duration: 2200 })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
