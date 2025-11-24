export interface Author {
    id: number;
    first_name: string;
    last_name: string;
    bio: string;
    birth_date: string | null;
}

export interface Book {
    id: number;
    title: string;
    description: string;
    publish_date: string;
    authors: number[];
    author_details?: Author[];
}

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface RegisterData {
    username: string;
    password: string;
    email?: string;
}

export interface TokenResponse {
    access: string;
    refresh: string;
}

export interface User {
    username: string;
    email?: string;
}

// ========================================
// Advanced Queries Types - REQUISITO 3b
// ========================================

export interface LibraryStatistics {
    total_books: number;
    total_authors: number;
    books_per_year: {
        year: number;
        count: number;
    }[];
    publish_date_stats: {
        earliest: string;
        latest: string;
    };
    avg_books_per_author: number;
}

export interface AuthorWithCount {
    id: number;
    first_name: string;
    last_name: string;
    full_name: string;
    bio: string;
    birth_date: string | null;
    book_count: number;
}

export interface BookComplexSearch {
    id: number;
    title: string;
    description: string;
    publish_date: string;
    author_count: number;
    authors: {
        id: number;
        first_name: string;
        last_name: string;
    }[];
}

export interface ComplexSearchParams {
    search?: string;
    year?: number;
    min_authors?: number;
}
