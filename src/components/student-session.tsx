import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';
export const StudentSession = createContext<{ user: User | null; ready: boolean }>({ user: null, ready: false });
export function useStudent() { return useContext(StudentSession); }
