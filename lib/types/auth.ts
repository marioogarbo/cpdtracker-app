export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  is_onboarded: boolean;

  // professional profile
  profession: string;
  profession_name?: string; // The actual profession name from the backend
  license_number: string;
  total_cpd_points: number;
  required_cpd_points: number;

  // Provider profile
  bio?: string;
  expertise?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isSubscribed: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthContextType extends AuthState {
  login: (data: LoginCredentials) => Promise<void>;
  register: (data: RegisterCredentials) => Promise<void>;
  googleAuth: (code: string, state: string) => Promise<void>;
  microsoftAuth: (code: string, state: string) => Promise<void>;
  resetPassword: (data: ResetPasswordCredentials) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<boolean>;
  //   clearError: () => void;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  re_password: string;
}

export interface ResetPasswordCredentials {
  uid: string;
  token: string;
  new_password: string;
  re_new_password: string;
}

export interface OAuthCredentials {
  code: string;
  state: string;
}

export interface ApiError {
  detail?: string;
  email?: string[];
  password?: string[];
  non_field_errors?: string[];
  [key: string]: string | string[] | undefined;
}
