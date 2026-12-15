import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes.jsx';
import SessionGate from './components/session/SessionGate.jsx';

export default function App() {
  return (
    <SessionGate>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          className: 'text-sm',
        }}
      />
    </SessionGate>
  );
}
