export interface User {
    user_id: string;
    first_name: string;
    last_name: string;
    email: string;
    role: string;
    photo_url?: string;
}

export interface AuthResponse {
    message: string;
    token: string;
    user: User;
}

export interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
    register: (data: any) => Promise<void>; // Add register
    isAuthenticated: boolean;
}
