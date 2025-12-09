import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "68f4ccd0204f94b51799d328", 
  requiresAuth: true // Ensure authentication is required for all operations
});
