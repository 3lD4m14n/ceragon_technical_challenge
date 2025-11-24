import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        apiClient.logout();
        navigate('/login');
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="min-h-screen">
            <nav className="glass-dark border-b border-white/10 sticky top-0 z-50">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-8">
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                                Library Manager
                            </h1>
                            <div className="flex space-x-4">
                                <Link
                                    to="/authors"
                                    className={`px-4 py-2 rounded-lg transition-all ${isActive('/authors')
                                        ? 'bg-purple-600 text-white'
                                        : 'text-gray-300 hover:bg-white/10'
                                        }`}
                                >
                                    Authors
                                </Link>
                                <Link
                                    to="/books"
                                    className={`px-4 py-2 rounded-lg transition-all ${isActive('/books')
                                        ? 'bg-purple-600 text-white'
                                        : 'text-gray-300 hover:bg-white/10'
                                        }`}
                                >
                                    Books
                                </Link>
                                <Link
                                    to="/analytics"
                                    className={`px-4 py-2 rounded-lg transition-all ${isActive('/analytics')
                                        ? 'bg-purple-600 text-white'
                                        : 'text-gray-300 hover:bg-white/10'
                                        }`}
                                >
                                    📊 Analytics
                                </Link>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-all"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </nav>
            <main className="container mx-auto px-4 py-8">{children}</main>
        </div>
    );
}
