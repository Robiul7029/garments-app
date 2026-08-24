import React from 'react';
import { useAuth } from './AuthContext';

// Role now comes from the logged-in account (see AuthContext) instead of
// a demo toggle. This wrapper is kept so every component that already
// calls useRole() for isAdmin keeps working without changes.
export function RoleProvider({ children }) {
  return children;
}

export function useRole() {
  const { user } = useAuth();
  return { role: user?.role || 'viewer', isAdmin: user?.role === 'admin' };
}
