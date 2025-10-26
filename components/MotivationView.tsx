import React, { useState, useEffect, useRef } from 'react';
import { HeartIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';

const MotivationView: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const passwordInputRef = useRef<HTMLInputElement>(null);

    const images = ['/pic1.jpeg', '/pic2.jpeg', '/pic3.jpeg', '/pic4.jpeg', '/pic5.jpeg', '/pic6.jpeg', '/pic7.jpeg'];

    useEffect(() => {
        // Focus input on mount if not authenticated
        if (!isAuthenticated) {
            passwordInputRef.current?.focus();
        }
    }, [isAuthenticated]);

    // Effect for auto-playing the carousel
    useEffect(() => {
        if (isAuthenticated) {
            const timer = setInterval(() => {
                setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
            }, 7000); // Change image every 7 seconds
            return () => clearInterval(timer);
        }
    }, [isAuthenticated, images.length]);


    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === 'Rose') {
            setIsAuthenticated(true);
            setError('');
        } else {
            setError('Incorrect password. Please try again.');
            passwordInputRef.current?.select();
        }
        setPassword('');
    };

    const nextImage = () => {
        setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
    };


    if (!isAuthenticated) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-4 text-center bg-gray-50">
                <HeartIcon className="w-16 h-16 text-red-300 mb-4" />
                <h1 className="text-2xl font-bold text-gray-800 mb-2">A Private Space</h1>
                <p className="text-gray-600 mb-6 max-w-sm">This section is locked for privacy. Please enter the password to continue.</p>
                <form onSubmit={handlePasswordSubmit} className="w-full max-w-xs">
                    <div className="flex flex-col space-y-4">
                        <input
                            ref={passwordInputRef}
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Password"
                            className="w-full px-4 py-2 text-center border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            aria-label="Password for private section"
                        />
                        <button type="submit" className="w-full px-4 py-2 bg-indigo-600 text-white border border-transparent rounded-md shadow-sm hover:bg-indigo-700 disabled:bg-indigo-400">
                            Unlock
                        </button>
                    </div>
                </form>
                {error && <p className="text-red-500 mt-4">{error}</p>}
            </div>
        );
    }

    return (
        <div className="relative w-full h-[calc(100vh-4rem)] overflow-hidden group bg-black">
            {images.map((src, index) => (
                <img
                    key={src}
                    src={src}
                    alt={`Motivation image ${index + 1}`}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                        index === currentImageIndex ? 'opacity-100 animate-kenburns' : 'opacity-0'
                    }`}
                />
            ))}
            
            {/* Dark overlay for better control contrast */}
            <div className="absolute inset-0 bg-black/10"></div>
            
            {/* Navigation Arrows */}
            <div className="absolute inset-0 flex items-center justify-between p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                <button onClick={prevImage} className="bg-black/40 text-white p-2 rounded-full hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white">
                    <ChevronLeftIcon className="w-6 h-6" />
                </button>
                <button onClick={nextImage} className="bg-black/40 text-white p-2 rounded-full hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white">
                    <ChevronRightIcon className="w-6 h-6" />
                </button>
            </div>
            
            {/* Dot Indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
                {images.map((_, index) => (
                     <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-2 h-2 rounded-full transition-all duration-300 ${
                            index === currentImageIndex ? 'bg-white scale-125' : 'bg-white/50'
                        }`}
                        aria-label={`Go to image ${index + 1}`}
                     ></button>
                ))}
            </div>
        </div>
    );
};

export default MotivationView;