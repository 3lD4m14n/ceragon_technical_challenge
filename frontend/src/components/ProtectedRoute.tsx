import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { apiClient } from '../api/client';

interface ProtectedRouteProps {
    children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
    if (!apiClient.isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}
