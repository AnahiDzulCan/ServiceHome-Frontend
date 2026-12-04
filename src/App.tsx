import { BrowserRouter } from 'react-router-dom';
import AuthProvider from './features/auth/components/AuthProvider';
import AppRouter from './routes/AppRouter';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
