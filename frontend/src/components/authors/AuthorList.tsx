import { Author } from '../../types/api';

interface AuthorListProps {
    authors: Author[];
    onEdit: (author: Author) => void;
    onDelete: (id: number) => void;
}

export default function AuthorList({ authors, onEdit, onDelete }: AuthorListProps) {
    const formatDate = (date: string | null) => {
        if (!date) return 'N/A';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    // Safety check to ensure authors is an array
    if (!Array.isArray(authors)) {
        console.error('AuthorList received non-array authors:', authors);
        return (
            <div className="col-span-full text-center py-12">
                <p className="text-red-400 text-lg">Error: Invalid data format</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {authors.map((author) => (
                <div key={author.id} className="card group animate-slide-in">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-xl font-bold text-white">
                                {author.first_name} {author.last_name}
                            </h3>
                            {author.birth_date && (
                                <p className="text-sm text-gray-400 mt-1">Born: {formatDate(author.birth_date)}</p>
                            )}
                        </div>
                    </div>

                    <p className="text-gray-300 mb-4 line-clamp-3">
                        {author.bio || 'No biography available'}
                    </p>

                    <div className="flex space-x-2">
                        <button
                            onClick={() => onEdit(author)}
                            className="px-4 py-2 rounded-lg bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 transition-all flex-1"
                        >
                            Edit
                        </button>
                        <button
                            onClick={() => {
                                if (confirm(`Are you sure you want to delete ${author.first_name} ${author.last_name}?`)) {
                                    onDelete(author.id);
                                }
                            }}
                            className="px-4 py-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-all flex-1"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            ))}

            {authors.length === 0 && (
                <div className="col-span-full text-center py-12">
                    <p className="text-gray-400 text-lg">No authors found</p>
                </div>
            )}
        </div>
    );
}
