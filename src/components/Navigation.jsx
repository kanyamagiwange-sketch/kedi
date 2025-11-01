import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <nav className="navbar">
      <div>
        <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
          KEDI
        </Link>
      </div>

      {/* Desktop Navigation */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-4">
        <Link to="/" className="nav-link">Ahabanza</Link>
        <Link to="/about" className="nav-link">Ibyerekeye</Link>
        <Link to="/marketplace" className="nav-link">Marketplace</Link>
        <Link to="/group-register" className="btn btn-secondary text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 rounded-md">
          Group Register
        </Link>
        <Link to="/group-login" className="btn btn-secondary text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 rounded-md">
          Group Login
        </Link>
        <Link to="/signup" className="btn btn-primary text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-lg">
          Sign Up
        </Link>
        <Link to="/login" className="btn btn-outline text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-lg">
          Sign In
        </Link>
        <Link to="/admin-login" className="nav-link text-xs sm:text-sm">Admin</Link>
      </div>

      {/* Mobile menu button */}
      <div className="menu-toggle-container">
        <button
          className="menu-toggle"
          onClick={toggleMenu}
          aria-expanded={isOpen}
          aria-label="Toggle navigation menu"
        >
          {isOpen ? '✕' : '☰'}
        </button>
        <span className="menu-label">menu</span>
      </div>

      {/* Mobile Navigation Menu */}
      <div className={`mobile-menu ${isOpen ? 'open' : ''}`}>
        <Link to="/" onClick={closeMenu} className="block py-2 px-4 hover:bg-gray-100">Ahabanza</Link>
        <Link to="/about" onClick={closeMenu} className="block py-2 px-4 hover:bg-gray-100">Ibyerekeye</Link>
        <Link to="/marketplace" onClick={closeMenu} className="block py-2 px-4 hover:bg-gray-100">Marketplace</Link>
        <Link to="/group-register" onClick={closeMenu} className="block py-2 px-4 hover:bg-gray-100 text-sm">Group Register</Link>
        <Link to="/group-login" onClick={closeMenu} className="block py-2 px-4 hover:bg-gray-100 text-sm">Group Login</Link>
        <Link to="/signup" onClick={closeMenu} className="block py-2 px-4 hover:bg-gray-100">Sign Up</Link>
        <Link to="/login" onClick={closeMenu} className="block py-2 px-4 hover:bg-gray-100">Sign In</Link>
        <Link to="/admin-login" onClick={closeMenu} className="block py-2 px-4 hover:bg-gray-100">Admin</Link>
      </div>
    </nav>
  );
}