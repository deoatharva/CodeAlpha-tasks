import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './redux/store'
import { setupInterceptors } from './services/api'
import App from './App.jsx'
import './index.css'

// Bind API client interceptors with Redux store to handle logouts on session expiration
setupInterceptors(store);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
)
