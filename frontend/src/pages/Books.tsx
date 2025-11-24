import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import BookList from '../components/books/BookList';
import BookForm from '../components/books/BookForm';
import { Book } from '../types/api';
import { apiClient } from '../api/client';

export default function Books() {
    const [books, setBooks] = useState<Book[]>([]);
    const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editingBook, setEditingBook] = useState<Book | undefined>();

    const loadBooks = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiClient.getBooks();
            setBooks(data);
            setFilteredBooks(data);
        } catch (error: any) {
            console.error('Failed to load books:', error);
            const errorMessage = error.response?.data?.detail
                || error.message
                || 'Failed to load books. Please check if the backend is running at http://localhost:8000';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBooks();
    }, []);

    useEffect(() => {
        if (search) {
            const filtered = books.filter(
                (book) =>
                    book.title.toLowerCase().includes(search.toLowerCase()) ||
                    book.description.toLowerCase().includes(search.toLowerCase()) ||
                    book.author_details?.some(
                        (author) =>
                            author.first_name.toLowerCase().includes(search.toLowerCase()) ||
                            author.last_name.toLowerCase().includes(search.toLowerCase())
                    )
            );
            setFilteredBooks(filtered);
        } else {
            setFilteredBooks(books);
        }
    }, [search, books]);

    const handleCreate = () => {
        setEditingBook(undefined);
        setShowForm(true);
    };

    const handleEdit = (book: Book) => {
        setEditingBook(book);
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        try {
            await apiClient.deleteBook(id);
            loadBooks();
        } catch (error) {
            console.error('Failed to delete book:', error);
            alert('Failed to delete book');
        }
    };

    const handleSave = () => {
        setShowForm(false);
        setEditingBook(undefined);
        loadBooks();
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingBook(undefined);
    };

    return (
        <Layout>
            <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                            Books
                        </h1>
                        <p className="text-gray-400 mt-2">Manage your library collection</p>
                    </div>
                    <button onClick={handleCreate} className="btn-primary">
                        + Create Book
                    </button>
                </div>

                <div className="glass-dark rounded-lg p-4">
                    <input
                        type="text"
                        placeholder="Search books by title, description, or author..."
                        className="input-field"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-200 px-6 py-4 rounded-lg">
                        <div className="flex items-start">
                            <div className="flex-1">
                                <p className="font-semibold mb-1">⚠️ Error loading books</p>
                                <p className="text-sm">{error}</p>
                            </div>
                            <button
                                onClick={loadBooks}
                                className="ml-4 px-4 py-2 bg-red-500/30 hover:bg-red-500/40 rounded-lg text-sm transition-all"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                )}

                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-gray-400 mt-4">Loading books...</p>
                    </div>
                ) : !error ? (
                    <BookList books={filteredBooks} onEdit={handleEdit} onDelete={handleDelete} />
                ) : null}
            </div>

            {showForm && <BookForm book={editingBook} onSave={handleSave} onCancel={handleCancel} />}
        </Layout>
    );
}
