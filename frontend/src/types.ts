/** Shared TypeScript types for the frontend. */

/** A use case tile returned by the /api/me endpoint. */
export interface UseCase {
  key: string;
  label: string;
  description: string;
  icon: string;
  route: string;
}

/** Response from GET /api/me */
export interface UserProfile {
  name: string;
  email: string;
  roles: string[];
  usecases: UseCase[];
}
