import { Book } from '../../types/api';

interface BookListProps {
    books: Book[];
    onEdit: (book: Book) => void;
    onDelete: (id: number) => void;
}

export default function BookList({ books, onEdit, onDelete }: BookListProps) {
    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    // Safety check to ensure books is an array
    if (!Array.isArray(books)) {
        console.error('BookList received non-array books:', books);
        return (
            <div className="col-span-full text-center py-12">
                <p className="text-red-400 text-lg">Error: Invalid data format</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
                <div key={book.id} className="card group animate-slide-in">
                    <div className="mb-4">
                        <h3 className="text-xl font-bold text-white mb-2">{book.title}</h3>
                        <p className="text-sm text-gray-400">Published: {formatDate(book.publish_date)}</p>
                    </div>

                    <p className="text-gray-300 mb-4 line-clamp-3">
                        {book.description || 'No description available'}
                    </p>

                    <div className="mb-4">
                        <p className="text-xs text-gray-400 mb-2">Authors:</p>
                        <div className="flex flex-wrap gap-2">
                            {book.author_details && book.author_details.length > 0 ? (
                                book.author_details.map((author) => (
                                    <span
                                        key={author.id}
                                        className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-sm"
                                    >
                                        {author.first_name} {author.last_name}
                                    </span>
                                ))
                            ) : (
                                <span className="text-gray-500 text-sm">No authors</span>
                            )}
                        </div>
                    </div>

                    <div className="flex space-x-2">
                        <button
                            onClick={() => onEdit(book)}
                            className="px-4 py-2 rounded-lg bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 transition-all flex-1"
                        >
                            Edit
                        </button>
                        <button
                            onClick={() => {
                                if (confirm(`Are you sure you want to delete "${book.title}"?`)) {
                                    onDelete(book.id);
                                }
                            }}
                            className="px-4 py-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-all flex-1"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            ))}

            {books.length === 0 && (
                <div className="col-span-full text-center py-12">
                    <p className="text-gray-400 text-lg">No books found</p>
                </div>
            )}
        </div>
    );
}
