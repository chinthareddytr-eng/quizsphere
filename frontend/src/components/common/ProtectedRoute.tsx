import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../../utils/hooks';

interface Props {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<Props> = ({ children }) => {
  const { token } = useAppSelector(s => s.auth);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
