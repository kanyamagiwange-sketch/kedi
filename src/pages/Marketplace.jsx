import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getMarketProducts, buyMarketProduct } from '../api';

const Marketplace = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    'All',
    'Agriculture',
    'Electronics',
    'Fashion',
    'Home & Garden',
    'Sports',
    'Vehicles',
    'Books',
    'Services',
    'Other'
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await getMarketProducts();
        setProducts(response.data.products);
        setFilteredProducts(response.data.products);
      } catch (err) {
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    // Check if user is logged in
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (token && role === 'user') {
      setUser({ token, role });
    }

    fetchProducts();
  }, []);

  // Filter products based on search and category
  useEffect(() => {
    let filtered = products;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.seller_username.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategory]);

  const handleBuy = async (productId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      await buyMarketProduct(productId);
      alert('Purchase successful! Check your wallet for confirmation.');
      // Refresh products
      const response = await getMarketProducts();
      setProducts(response.data.products);
    } catch (err) {
      alert(err.response?.data?.message || 'Purchase failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Marketplace-specific Navigation */}
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo */}
              <div className="flex items-center">
                <Link to="/" className="text-2xl font-bold text-blue-600">
                  KEDI
                </Link>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center space-x-8">
                <Link to="/" className="text-gray-700 hover:text-blue-600 transition-colors">Home</Link>
                <Link to="/marketplace" className="text-blue-600 font-medium">Marketplace</Link>
                <Link to="/about" className="text-gray-700 hover:text-blue-600 transition-colors">About</Link>
                <Link to="/group-register" className="text-gray-700 hover:text-blue-600 transition-colors text-sm">Group Register</Link>
                <Link to="/group-login" className="text-gray-700 hover:text-blue-600 transition-colors text-sm">Group Login</Link>
              </div>

              {/* User Actions */}
              <div className="flex items-center space-x-4">
                {user ? (
                  <>
                    <Link to="/user-dashboard" className="text-gray-700 hover:text-blue-600 transition-colors">
                      Dashboard
                    </Link>
                    <button
                      onClick={() => {
                        localStorage.removeItem('token');
                        localStorage.removeItem('role');
                        window.location.href = '/login';
                      }}
                      className="text-gray-700 hover:text-blue-600 transition-colors"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="text-gray-700 hover:text-blue-600 transition-colors">
                      Sign In
                    </Link>
                    <Link to="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                      Sign Up
                    </Link>
                  </>
                )}
              </div>

              {/* Mobile menu button */}
              <div className="md:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="text-gray-700 hover:text-blue-600"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Mobile Navigation Menu */}
            {isMobileMenuOpen && (
              <div className="md:hidden border-t border-gray-200 py-4">
                <div className="flex flex-col space-y-4">
                  <Link to="/" className="text-gray-700 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
                  <Link to="/marketplace" className="text-blue-600 font-medium" onClick={() => setIsMobileMenuOpen(false)}>Marketplace</Link>
                  <Link to="/about" className="text-gray-700 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>About</Link>
                  <Link to="/group-register" className="text-gray-700 hover:text-blue-600 transition-colors text-sm" onClick={() => setIsMobileMenuOpen(false)}>Group Register</Link>
                  <Link to="/group-login" className="text-gray-700 hover:text-blue-600 transition-colors text-sm" onClick={() => setIsMobileMenuOpen(false)}>Group Login</Link>
                  <div className="border-t border-gray-200 pt-4 flex flex-col space-y-2">
                    {user ? (
                      <>
                        <Link to="/user-dashboard" className="text-gray-700 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Dashboard</Link>
                        <button
                          onClick={() => {
                            localStorage.removeItem('token');
                            localStorage.removeItem('role');
                            window.location.href = '/login';
                          }}
                          className="text-left text-gray-700 hover:text-blue-600 transition-colors"
                        >
                          Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <Link to="/login" className="text-gray-700 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Sign In</Link>
                        <Link to="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-center" onClick={() => setIsMobileMenuOpen(false)}>Sign Up</Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="pt-4 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading marketplace...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Marketplace-specific Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold text-blue-600">
                KEDI
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-gray-700 hover:text-blue-600 transition-colors">Home</Link>
              <Link to="/marketplace" className="text-blue-600 font-medium">Marketplace</Link>
              <Link to="/about" className="text-gray-700 hover:text-blue-600 transition-colors">About</Link>
              <Link to="/group-register" className="text-gray-700 hover:text-blue-600 transition-colors text-sm">Group Register</Link>
              <Link to="/group-login" className="text-gray-700 hover:text-blue-600 transition-colors text-sm">Group Login</Link>
            </div>

            {/* User Actions */}
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <Link to="/user-dashboard" className="text-gray-700 hover:text-blue-600 transition-colors">
                    Dashboard
                  </Link>
                  <button
                    onClick={() => {
                      localStorage.removeItem('token');
                      localStorage.removeItem('role');
                      window.location.href = '/login';
                    }}
                    className="text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-700 hover:text-blue-600 transition-colors">
                    Sign In
                  </Link>
                  <Link to="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-gray-700 hover:text-blue-600"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile Navigation Menu */}
          {isMobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 py-4">
              <div className="flex flex-col space-y-4">
                <Link to="/" className="text-gray-700 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
                <Link to="/marketplace" className="text-blue-600 font-medium" onClick={() => setIsMobileMenuOpen(false)}>Marketplace</Link>
                <Link to="/about" className="text-gray-700 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>About</Link>
                <Link to="/group-register" className="text-gray-700 hover:text-blue-600 transition-colors text-sm" onClick={() => setIsMobileMenuOpen(false)}>Group Register</Link>
                <Link to="/group-login" className="text-gray-700 hover:text-blue-600 transition-colors text-sm" onClick={() => setIsMobileMenuOpen(false)}>Group Login</Link>
                <div className="border-t border-gray-200 pt-4 flex flex-col space-y-2">
                  {user ? (
                    <>
                      <Link to="/user-dashboard" className="text-gray-700 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Dashboard</Link>
                      <button
                        onClick={() => {
                          localStorage.removeItem('token');
                          localStorage.removeItem('role');
                          window.location.href = '/login';
                        }}
                        className="text-left text-gray-700 hover:text-blue-600 transition-colors"
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="text-gray-700 hover:text-blue-600 transition-colors" onClick={() => setIsMobileMenuOpen(false)}>Sign In</Link>
                      <Link to="/signup" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-center" onClick={() => setIsMobileMenuOpen(false)}>Sign Up</Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      <div className="pt-4 pb-12">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center">
              <h1 className="text-5xl font-bold mb-6">KEDI Marketplace</h1>
              <p className="text-xl mb-8 max-w-3xl mx-auto">
                Buy and sell products using your KEDI Wallet. Verified members can list items and earn income.
              </p>

              {/* Search Bar */}
              <div className="max-w-md mx-auto mb-8">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products, sellers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 pr-10 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <svg className="h-3 w-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {user ? (
                  <>
                    <button
                      onClick={() => navigate('/marketplace/sell')}
                      className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                    >
                      Start Selling
                    </button>
                    <button
                      onClick={() => navigate('/user-dashboard')}
                      className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                    >
                      My Dashboard
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => navigate('/signup')}
                      className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
                    >
                      Join KEDI Network
                    </button>
                    <button
                      onClick={() => navigate('/login')}
                      className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                    >
                      Sign In to Buy
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Filter Bar */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-8 -mt-8 relative z-10">
            <div className="flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-8 text-center">
              {error}
            </div>
          )}

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {searchTerm || selectedCategory !== 'All'
                  ? 'No products match your search criteria.'
                  : 'No products available at the moment.'
                }
              </p>
              {user && (
                <button
                  onClick={() => navigate('/marketplace/sell')}
                  className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                >
                  Be the first to sell!
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {filteredProducts.map((product) => (
                <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  {/* Product Image */}
                  <div className="aspect-w-1 aspect-h-1 bg-gray-200">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-48 object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-300 flex items-center justify-center">
                        <span className="text-gray-500">No Image</span>
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                      {product.name}
                    </h3>

                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {product.description}
                    </p>

                    <div className="flex items-center justify-between mb-3">
                      <span className="text-2xl font-bold text-green-600">
                        {product.price} RWF
                      </span>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {product.category}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 mb-4">
                      Seller: {product.seller_username}
                    </p>

                    {/* Buy Button */}
                    {user ? (
                      <button
                        onClick={() => handleBuy(product.id)}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors font-medium"
                      >
                        Buy with KEDI Wallet
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate('/login')}
                        className="w-full bg-gray-600 text-white py-2 px-4 rounded hover:bg-gray-700 transition-colors font-medium"
                      >
                        Create KEDI Account to Buy
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Sell Button for logged-in users */}
          {user && (
            <div className="text-center mt-12 bg-white rounded-lg shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Ready to Start Selling?</h2>
              <p className="text-gray-600 mb-6">
                Join thousands of verified KEDI members who are earning income by selling products on our marketplace.
              </p>
              <button
                onClick={() => navigate('/marketplace/sell')}
                className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold text-lg"
              >
                Sell Your Products
              </button>
              <p className="text-sm text-gray-600 mt-4">
                Earn 98% of the sale price after 2% KEDI commission
              </p>
            </div>
          )}

          {/* Non-members CTA */}
          {!user && (
            <div className="text-center mt-12 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Join KEDI Network to Buy & Sell</h2>
              <p className="text-gray-600 mb-6">
                Create your free KEDI account to access the marketplace, buy products with your wallet, and start earning by selling.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  Create Free Account
                </button>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-white text-blue-600 border border-blue-600 px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
                >
                  Sign In
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Marketplace;