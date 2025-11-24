import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import {
    Author,
    Book,
    LoginCredentials,
    RegisterData,
    TokenResponse,
    LibraryStatistics,
    AuthorWithCount,
    BookComplexSearch,
    ComplexSearchParams
} from '../types/api';

const API_BASE_URL = 'http://localhost:8000/api';

class ApiClient {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: API_BASE_URL,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Request interceptor to add auth token
        this.client.interceptors.request.use(
            (config: InternalAxiosRequestConfig) => {
                const token = localStorage.getItem('access_token');
                if (token && config.headers) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        // Response interceptor for token refresh
        this.client.interceptors.response.use(
            (response) => response,
            async (error) => {
                const originalRequest = error.config;

                if (error.response?.status === 401 && !originalRequest._retry) {
                    originalRequest._retry = true;

                    try {
                        const refreshToken = localStorage.getItem('refresh_token');
                        if (!refreshToken) {
                            this.logout();
                            return Promise.reject(error);
                        }

                        const response = await axios.post(`${API_BASE_URL}/token/refresh/`, {
                            refresh: refreshToken,
                        });

                        const { access } = response.data;
                        localStorage.setItem('access_token', access);

                        originalRequest.headers.Authorization = `Bearer ${access}`;
                        return this.client(originalRequest);
                    } catch (refreshError) {
                        this.logout();
                        return Promise.reject(refreshError);
                    }
                }

                return Promise.reject(error);
            }
        );
    }

    // Auth methods
    async login(credentials: LoginCredentials): Promise<TokenResponse> {
        const response = await this.client.post<TokenResponse>('/token/', credentials);
        const { access, refresh } = response.data;
        localStorage.setItem('access_token', access);
        localStorage.setItem('refresh_token', refresh);
        return response.data;
    }

    async register(data: RegisterData): Promise<{ message: string; username: string }> {
        const response = await this.client.post('/register/', data);
        return response.data;
    }

    logout(): void {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
    }

    isAuthenticated(): boolean {
        return !!localStorage.getItem('access_token');
    }

    // Authors CRUD
    async getAuthors(search?: string): Promise<Author[]> {
        const params = search ? { search } : {};
        const response = await this.client.get<Author[] | { results: Author[] }>('/authors/', { params });

        // Handle paginated response (DRF default) or direct array
        if (Array.isArray(response.data)) {
            return response.data;
        } else if (response.data && 'results' in response.data) {
            return response.data.results;
        }

        console.error('Unexpected response format:', response.data);
        return [];
    }

    async getAuthor(id: number): Promise<Author> {
        const response = await this.client.get<Author>(`/authors/${id}/`);
        return response.data;
    }

    async createAuthor(author: Omit<Author, 'id'>): Promise<Author> {
        const response = await this.client.post<Author>('/authors/', author);
        return response.data;
    }

    async updateAuthor(id: number, author: Partial<Author>): Promise<Author> {
        const response = await this.client.patch<Author>(`/authors/${id}/`, author);
        return response.data;
    }

    async deleteAuthor(id: number): Promise<void> {
        await this.client.delete(`/authors/${id}/`);
    }

    // Books CRUD
    async getBooks(search?: string): Promise<Book[]> {
        const params = search ? { search } : {};
        const response = await this.client.get<Book[] | { results: Book[] }>('/books/', { params });

        // Handle paginated response (DRF default) or direct array
        if (Array.isArray(response.data)) {
            return response.data;
        } else if (response.data && 'results' in response.data) {
            return response.data.results;
        }

        console.error('Unexpected response format:', response.data);
        return [];
    }

    async getBook(id: number): Promise<Book> {
        const response = await this.client.get<Book>(`/books/${id}/`);
        return response.data;
    }

    async createBook(book: Omit<Book, 'id' | 'author_details'>): Promise<Book> {
        const response = await this.client.post<Book>('/books/', book);
        return response.data;
    }

    async updateBook(id: number, book: Partial<Omit<Book, 'author_details'>>): Promise<Book> {
        const response = await this.client.patch<Book>(`/books/${id}/`, book);
        return response.data;
    }

    async deleteBook(id: number): Promise<void> {
        await this.client.delete(`/books/${id}/`);
    }

    // ========================================
    // Advanced Queries - REQUISITO 3b
    // ========================================

    /**
     * Get library statistics using aggregate and annotate
     */
    async getLibraryStatistics(): Promise<LibraryStatistics> {
        const response = await this.client.get<LibraryStatistics>('/statistics/');
        return response.data;
    }

    /**
     * Get authors with book count using annotate
     * @param minBooks - Minimum number of books to filter by (optional)
     */
    async getAuthorsWithCount(minBooks?: number): Promise<AuthorWithCount[]> {
        const params = minBooks !== undefined ? { min_books: minBooks } : {};
        const response = await this.client.get<AuthorWithCount[]>('/authors-with-count/', { params });
        return response.data;
    }

    /**
     * Complex book search using Q objects and multiple filters
     */
    async searchBooksComplex(params: ComplexSearchParams): Promise<BookComplexSearch[]> {
        const response = await this.client.get<BookComplexSearch[]>('/books/search/complex/', {
            params
        });
        return response.data;
    }

    /**
     * Get prolific authors (2+ books) using ViewSet action
     */
    async getProlificAuthors(): Promise<Author[]> {
        const response = await this.client.get<Author[] | { results: Author[] }>('/authors/prolific/');

        // Handle paginated or direct response
        if (Array.isArray(response.data)) {
            return response.data;
        } else if (response.data && 'results' in response.data) {
            return response.data.results;
        }

        return [];
    }

    /**
     * Get recent books (last 5 years) using ViewSet action
     */
    async getRecentBooks(): Promise<Book[]> {
        const response = await this.client.get<Book[] | { results: Book[] }>('/books/recent/');

        // Handle paginated or direct response
        if (Array.isArray(response.data)) {
            return response.data;
        } else if (response.data && 'results' in response.data) {
            return response.data.results;
        }

        return [];
    }
}

export const apiClient = new ApiClient();
