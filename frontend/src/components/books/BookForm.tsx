import { useState, useEffect } from 'react';
import { Book, Author } from '../../types/api';
import { apiClient } from '../../api/client';

interface BookFormProps {
    book?: Book;
    onSave: () => void;
    onCancel: () => void;
}

export default function BookForm({ book, onSave, onCancel }: BookFormProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [publishDate, setPublishDate] = useState('');
    const [selectedAuthors, setSelectedAuthors] = useState<number[]>([]);
    const [availableAuthors, setAvailableAuthors] = useState<Author[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadAuthors();
        if (book) {
            setTitle(book.title);
            setDescription(book.description);
            setPublishDate(book.publish_date);
            setSelectedAuthors(book.authors);
        }
    }, [book]);

    const loadAuthors = async () => {
        try {
            const authors = await apiClient.getAuthors();
            setAvailableAuthors(authors);
        } catch (err) {
            console.error('Failed to load authors:', err);
        }
    };

    const handleAuthorToggle = (authorId: number) => {
        setSelectedAuthors((prev) =>
            prev.includes(authorId)
                ? prev.filter((id) => id !== authorId)
                : [...prev, authorId]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (selectedAuthors.length === 0) {
            setError('Please select at least one author');
            return;
        }

        setLoading(true);

        try {
            const bookData = {
                title,
                description,
                publish_date: publishDate,
                authors: selectedAuthors,
            };

            if (book) {
                await apiClient.updateBook(book.id, bookData);
            } else {
                await apiClient.createBook(bookData);
            }
            onSave();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to save book');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    {book ? 'Edit Book' : 'Create New Book'}
                </h2>

                {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Title *
                        </label>
                        <input
                            type="text"
                            required
                            className="input-field"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter book title"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Publish Date *
                        </label>
                        <input
                            type="date"
                            required
                            className="input-field"
                            value={publishDate}
                            onChange={(e) => setPublishDate(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Description
                        </label>
                        <textarea
                            className="input-field min-h-[120px]"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter book description"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Authors * (Select at least one)
                        </label>
                        <div className="glass-dark rounded-lg p-4 max-h-48 overflow-y-auto space-y-2">
                            {availableAuthors.map((author) => (
                                <label
                                    key={author.id}
                                    className="flex items-center space-x-3 cursor-pointer hover:bg-white/5 p-2 rounded transition-all"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedAuthors.includes(author.id)}
                                        onChange={() => handleAuthorToggle(author.id)}
                                        className="w-4 h-4 rounded border-gray-600 text-purple-600 focus:ring-2 focus:ring-purple-500"
                                    />
                                    <span className="text-gray-300">
                                        {author.first_name} {author.last_name}
                                    </span>
                                </label>
                            ))}
                            {availableAuthors.length === 0 && (
                                <p className="text-gray-400 text-center py-4">
                                    No authors available. Create authors first.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex space-x-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Saving...' : book ? 'Update Book' : 'Create Book'}
                        </button>
                        <button
                            type="button"
                            onClick={onCancel}
                            className="px-6 py-3 rounded-lg bg-gray-600 hover:bg-gray-700 text-white font-semibold transition-all flex-1"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
