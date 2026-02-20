import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, Package, Users, Building2, TrendingUp, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';

interface SearchResult {
  id: string;
  type: 'invoice' | 'quote' | 'customer' | 'vendor' | 'item' | 'salesorder' | 'grn';
  title: string;
  subtitle: string;
  amount?: number;
  status?: string;
  date?: Date;
  url: string;
}

const mockResults: SearchResult[] = [
  {
    id: '1',
    type: 'invoice',
    title: 'INV-2024-001',
    subtitle: 'ABC Trading LLC',
    amount: 5250,
    status: 'Paid',
    date: new Date('2024-01-15'),
    url: '/sales/invoices/1'
  },
  {
    id: '2',
    type: 'customer',
    title: 'ABC Trading LLC',
    subtitle: 'customer@abctrading.ae',
    url: '/sales/customers/1'
  },
  {
    id: '3',
    type: 'item',
    title: 'Laptop Dell XPS 15',
    subtitle: 'LP001 - 45 units in stock',
    url: '/inventory/items/1'
  },
  {
    id: '4',
    type: 'salesorder',
    title: 'SO-2024-001',
    subtitle: 'XYZ Electronics',
    amount: 3500,
    status: 'Confirmed',
    date: new Date('2024-01-16'),
    url: '/sales/orders/1'
  }
];

export const GlobalSearch = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      return;
    }

    setIsLoading(true);
    // Simulate API call
    const timer = setTimeout(() => {
      const filtered = mockResults.filter(result =>
        result.title.toLowerCase().includes(query.toLowerCase()) ||
        result.subtitle.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'invoice':
      case 'quote':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'customer':
        return <Users className="w-4 h-4 text-green-600" />;
      case 'vendor':
        return <Building2 className="w-4 h-4 text-orange-600" />;
      case 'item':
        return <Package className="w-4 h-4 text-purple-600" />;
      case 'salesorder':
        return <TrendingUp className="w-4 h-4 text-blue-600" />;
      case 'grn':
        return <Package className="w-4 h-4 text-green-600" />;
      default:
        return <Settings className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'invoice':
      case 'quote':
        return 'bg-blue-100 text-blue-800';
      case 'customer':
        return 'bg-green-100 text-green-800';
      case 'vendor':
        return 'bg-orange-100 text-orange-800';
      case 'item':
        return 'bg-purple-100 text-purple-800';
      case 'salesorder':
        return 'bg-blue-100 text-blue-800';
      case 'grn':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleResultClick = (result: SearchResult) => {
    navigate(result.url);
    setIsOpen(false);
    setQuery('');
  };

  return (
    <>
      {/* Search Trigger */}
      <div className="relative">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-3 py-2 text-sm bg-white border rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Search className="w-4 h-4 text-gray-500" />
          <span className="text-gray-500">Search...</span>
          <kbd className="px-2 py-1 text-xs bg-gray-100 border rounded">⌘K</kbd>
        </button>
      </div>

      {/* Search Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-20"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-2xl mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <Card>
                <CardContent className="p-0">
                  {/* Search Input */}
                  <div className="flex items-center gap-3 p-4 border-b">
                    <Search className="w-5 h-5 text-gray-400" />
                    <Input
                      ref={inputRef}
                      placeholder="Search invoices, customers, items, orders..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="border-0 text-lg focus-visible:ring-0"
                      autoFocus
                    />
                    <kbd className="px-2 py-1 text-xs bg-gray-100 border rounded">ESC</kbd>
                  </div>

                  {/* Search Results */}
                  <div className="max-h-96 overflow-y-auto">
                    {isLoading ? (
                      <div className="p-8 text-center text-gray-500">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                        Searching...
                      </div>
                    ) : results.length > 0 ? (
                      <div className="p-2">
                        {results.map((result, index) => (
                          <motion.div
                            key={result.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => handleResultClick(result)}
                          >
                            <div className="p-2 rounded-full bg-gray-100">
                              {getTypeIcon(result.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold truncate">{result.title}</h3>
                                <Badge className={getTypeColor(result.type)}>
                                  {result.type}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 truncate">{result.subtitle}</p>
                              <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                                {result.amount && (
                                  <span>AED {result.amount.toLocaleString()}</span>
                                )}
                                {result.status && (
                                  <span>{result.status}</span>
                                )}
                                {result.date && (
                                  <span>{result.date.toLocaleDateString()}</span>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : query.trim() !== '' ? (
                      <div className="p-8 text-center text-gray-500">
                        <Search className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p>No results found for "{query}"</p>
                        <p className="text-sm">Try searching with different keywords</p>
                      </div>
                    ) : (
                      <div className="p-8 text-center text-gray-500">
                        <Search className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p>Start typing to search</p>
                        <p className="text-sm">Search across invoices, customers, items, and more</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default GlobalSearch;
