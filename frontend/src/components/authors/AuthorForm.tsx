import { useState, useEffect } from 'react';
import { Author } from '../../types/api';
import { apiClient } from '../../api/client';

interface AuthorFormProps {
    author?: Author;
    onSave: () => void;
    onCancel: () => void;
}

export default function AuthorForm({ author, onSave, onCancel }: AuthorFormProps) {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [bio, setBio] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (author) {
            setFirstName(author.first_name);
            setLastName(author.last_name);
            setBio(author.bio);
            setBirthDate(author.birth_date || '');
        }
    }, [author]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const authorData = {
                first_name: firstName,
                last_name: lastName,
                bio,
                birth_date: birthDate || null,
            };

            if (author) {
                await apiClient.updateAuthor(author.id, authorData);
            } else {
                await apiClient.createAuthor(authorData);
            }
            onSave();
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to save author');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="card max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    {author ? 'Edit Author' : 'Create New Author'}
                </h2>

                {error && (
                    <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                First Name *
                            </label>
                            <input
                                type="text"
                                required
                                className="input-field"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="Enter first name"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Last Name *
                            </label>
                            <input
                                type="text"
                                required
                                className="input-field"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                placeholder="Enter last name"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Birth Date
                        </label>
                        <input
                            type="date"
                            className="input-field"
                            value={birthDate}
                            onChange={(e) => setBirthDate(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Biography
                        </label>
                        <textarea
                            className="input-field min-h-[120px]"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Enter author biography"
                        />
                    </div>

                    <div className="flex space-x-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Saving...' : author ? 'Update Author' : 'Create Author'}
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
