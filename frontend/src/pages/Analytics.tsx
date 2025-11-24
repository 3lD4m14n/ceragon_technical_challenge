import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { apiClient } from '../api/client';
import {
    LibraryStatistics,
    AuthorWithCount,
    BookComplexSearch,
} from '../types/api';

export default function Analytics() {
    const [statistics, setStatistics] = useState<LibraryStatistics | null>(null);
    const [authorsWithCount, setAuthorsWithCount] = useState<AuthorWithCount[]>([]);
    const [complexSearchResults, setComplexSearchResults] = useState<BookComplexSearch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Complex search filters
    const [searchTerm, setSearchTerm] = useState('');
    const [yearFilter, setYearFilter] = useState('');
    const [minAuthors, setMinAuthors] = useState('');
    const [minBooks, setMinBooks] = useState(2);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Load statistics and authors with count
            const [stats, authors] = await Promise.all([
                apiClient.getLibraryStatistics(),
                apiClient.getAuthorsWithCount(minBooks),
            ]);

            setStatistics(stats);
            setAuthorsWithCount(authors);
        } catch (err: any) {
            setError(err.message || 'Error loading data');
            console.error('Error loading analytics:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleComplexSearch = async () => {
        try {
            const results = await apiClient.searchBooksComplex({
                search: searchTerm || undefined,
                year: yearFilter ? parseInt(yearFilter) : undefined,
                min_authors: minAuthors ? parseInt(minAuthors) : undefined,
            });
            setComplexSearchResults(results);
        } catch (err: any) {
            console.error('Error in complex search:', err);
            setError(err.message || 'Error searching books');
        }
    };

    const handleMinBooksChange = async (value: number) => {
        setMinBooks(value);
        try {
            const authors = await apiClient.getAuthorsWithCount(value);
            setAuthorsWithCount(authors);
        } catch (err: any) {
            console.error('Error filtering authors:', err);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout>
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-8">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg shadow-lg px-8 py-6 text-white">
                    <h1 className="text-3xl font-bold mb-2">📊 Library Analytics</h1>
                    <p className="text-indigo-100">
                        Advanced queries with annotate, aggregate, and complex filters
                    </p>
                </div>

                {/* Statistics Overview */}
                {statistics && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Total Books</p>
                                    <p className="text-3xl font-bold text-gray-900">{statistics.total_books}</p>
                                </div>
                                <div className="bg-blue-100 rounded-full p-3">
                                    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Total Authors</p>
                                    <p className="text-3xl font-bold text-gray-900">{statistics.total_authors}</p>
                                </div>
                                <div className="bg-green-100 rounded-full p-3">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Avg Books/Author</p>
                                    <p className="text-3xl font-bold text-gray-900">
                                        {statistics.avg_books_per_author.toFixed(1)}
                                    </p>
                                </div>
                                <div className="bg-purple-100 rounded-full p-3">
                                    <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-600">Date Range</p>
                                    <p className="text-sm font-semibold text-gray-900">
                                        {new Date(statistics.publish_date_stats.earliest).getFullYear()} -{' '}
                                        {new Date(statistics.publish_date_stats.latest).getFullYear()}
                                    </p>
                                </div>
                                <div className="bg-orange-100 rounded-full p-3">
                                    <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Books Per Year Chart */}
                {statistics && statistics.books_per_year.length > 0 && (
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">📚 Books by Year</h2>
                        <div className="space-y-3">
                            {statistics.books_per_year.map((item) => (
                                <div key={item.year} className="flex items-center">
                                    <span className="w-16 text-sm font-medium text-gray-600">{item.year}</span>
                                    <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                                        <div
                                            className="bg-gradient-to-r from-indigo-500 to-purple-600 h-full flex items-center justify-end pr-2"
                                            style={{
                                                width: `${(item.count / Math.max(...statistics.books_per_year.map(b => b.count))) * 100}%`,
                                                minWidth: '2rem',
                                            }}
                                        >
                                            <span className="text-xs font-bold text-white">{item.count}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Authors with Book Count */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-gray-900">👥 Authors by Productivity</h2>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-gray-600">Min books:</label>
                            <select
                                value={minBooks}
                                onChange={(e) => handleMinBooksChange(parseInt(e.target.value))}
                                className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                                <option value="0">All</option>
                                <option value="1">1+</option>
                                <option value="2">2+</option>
                                <option value="3">3+</option>
                                <option value="5">5+</option>
                            </select>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Author
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Bio
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Books
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {authorsWithCount.length === 0 ? (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-center text-gray-500">
                                            No authors found with {minBooks}+ books
                                        </td>
                                    </tr>
                                ) : (
                                    authorsWithCount.map((author) => (
                                        <tr key={author.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-medium text-gray-900">{author.full_name}</div>
                                                {author.birth_date && (
                                                    <div className="text-xs text-gray-500">
                                                        Born: {new Date(author.birth_date).toLocaleDateString()}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-600 max-w-md truncate">
                                                    {author.bio || 'No bio available'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-indigo-100 text-indigo-800 font-bold">
                                                    {author.book_count}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Complex Search */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">🔍 Advanced Book Search</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Search Term</label>
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search in title, desc, authors..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                            <input
                                type="number"
                                value={yearFilter}
                                onChange={(e) => setYearFilter(e.target.value)}
                                placeholder="e.g., 2023"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Min Authors</label>
                            <input
                                type="number"
                                value={minAuthors}
                                onChange={(e) => setMinAuthors(e.target.value)}
                                placeholder="e.g., 1"
                                min="0"
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                    <button
                        onClick={handleComplexSearch}
                        className="w-full md:w-auto px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors font-medium"
                    >
                        Search
                    </button>

                    {/* Search Results */}
                    {complexSearchResults.length > 0 && (
                        <div className="mt-6 space-y-3">
                            <h3 className="font-semibold text-gray-900">Results ({complexSearchResults.length})</h3>
                            {complexSearchResults.map((book) => (
                                <div
                                    key={book.id}
                                    className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-colors"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-gray-900">{book.title}</h4>
                                            <p className="text-sm text-gray-600 mt-1">{book.description}</p>
                                            <div className="flex items-center gap-4 mt-2">
                                                <span className="text-xs text-gray-500">
                                                    📅 {new Date(book.publish_date).toLocaleDateString()}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    👥 {book.author_count} author{book.author_count !== 1 ? 's' : ''}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {book.authors.map((author) => (
                                                    <span
                                                        key={author.id}
                                                        className="inline-block px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full"
                                                    >
                                                        {author.first_name} {author.last_name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}
