import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

// `fallback`: send signed-out visitors to a public page instead of sign-in.
export default function RequireAuth({ children, fallback }) {
  const { session, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;
  if (!session && fallback) return <Navigate to={fallback} replace />;
  if (!session) return <Navigate to="/auth" state={{ from: location }} replace />;
  return children;
}
