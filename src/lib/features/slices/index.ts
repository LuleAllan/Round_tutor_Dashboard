import { combineReducers } from '@reduxjs/toolkit';

import { authReducer } from '@/lib/features/slices/authSlice';
import { cashRequestsReducer } from '@/lib/features/slices/cashRequestsSlice';
import { contentReducer } from '@/lib/features/slices/contentSlice';
import { financeReducer } from '@/lib/features/slices/financeSlice';
import { liveClassesReducer } from '@/lib/features/slices/liveClassesSlice';
import { profileReducer } from '@/lib/features/slices/profileSlice';
import { schoolsReducer } from '@/lib/features/slices/schoolsSlice';
import { statsReducer } from '@/lib/features/slices/statsSlice';
import { tutorsReducer } from '@/lib/features/slices/tutorsSlice';
import { usersReducer } from '@/lib/features/slices/usersSlice';

export const rootReducer = combineReducers({
  auth: authReducer,
  cashRequests: cashRequestsReducer,
  content: contentReducer,
  finance: financeReducer,
  liveClasses: liveClassesReducer,
  profile: profileReducer,
  schools: schoolsReducer,
  stats: statsReducer,
  tutors: tutorsReducer,
  users: usersReducer,
});

// Actions are imported from their own slice file rather than re-exported here:
// `contentSlice` and `tutorsSlice` both own a `searchChanged`, and a barrel
// would make which one you got a matter of import order.
