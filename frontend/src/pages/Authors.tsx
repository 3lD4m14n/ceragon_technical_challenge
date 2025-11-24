import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import AuthorList from '../components/authors/AuthorList';
import AuthorForm from '../components/authors/AuthorForm';
import { Author } from '../types/api';
import { apiClient } from '../api/client';

export default function Authors() {
    const [authors, setAuthors] = useState<Author[]>([]);
    const [filteredAuthors, setFilteredAuthors] = useState<Author[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editingAuthor, setEditingAuthor] = useState<Author | undefined>();

    const loadAuthors = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiClient.getAuthors();
            setAuthors(data);
            setFilteredAuthors(data);
        } catch (error: any) {
            console.error('Failed to load authors:', error);
            const errorMessage = error.response?.data?.detail
                || error.message
                || 'Failed to load authors. Please check if the backend is running at http://localhost:8000';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAuthors();
    }, []);

    useEffect(() => {
        if (search) {
            const filtered = authors.filter(
                (author) =>
                    author.first_name.toLowerCase().includes(search.toLowerCase()) ||
                    author.last_name.toLowerCase().includes(search.toLowerCase()) ||
                    author.bio.toLowerCase().includes(search.toLowerCase())
            );
            setFilteredAuthors(filtered);
        } else {
            setFilteredAuthors(authors);
        }
    }, [search, authors]);

    const handleCreate = () => {
        setEditingAuthor(undefined);
        setShowForm(true);
    };

    const handleEdit = (author: Author) => {
        setEditingAuthor(author);
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        try {
            await apiClient.deleteAuthor(id);
            loadAuthors();
        } catch (error) {
            console.error('Failed to delete author:', error);
            alert('Failed to delete author');
        }
    };

    const handleSave = () => {
        setShowForm(false);
        setEditingAuthor(undefined);
        loadAuthors();
    };

    const handleCancel = () => {
        setShowForm(false);
        setEditingAuthor(undefined);
    };

    return (
        <Layout>
            <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            Authors
                        </h1>
                        <p className="text-gray-400 mt-2">Manage your library authors</p>
                    </div>
                    <button onClick={handleCreate} className="btn-primary">
                        + Create Author
                    </button>
                </div>

                <div className="glass-dark rounded-lg p-4">
                    <input
                        type="text"
                        placeholder="Search authors by name or biography..."
                        className="input-field"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-200 px-6 py-4 rounded-lg">
                        <div className="flex items-start">
                            <div className="flex-1">
                                <p className="font-semibold mb-1">⚠️ Error loading authors</p>
                                <p className="text-sm">{error}</p>
                            </div>
                            <button
                                onClick={loadAuthors}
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
                        <p className="text-gray-400 mt-4">Loading authors...</p>
                    </div>
                ) : !error ? (
                    <AuthorList authors={filteredAuthors} onEdit={handleEdit} onDelete={handleDelete} />
                ) : null}
            </div>

            {showForm && (
                <AuthorForm author={editingAuthor} onSave={handleSave} onCancel={handleCancel} />
            )}
        </Layout>
    );
}
