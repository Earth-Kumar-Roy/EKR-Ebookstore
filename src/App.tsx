import { useMemo, useState } from 'react';
import { Search, ShoppingBag, X } from 'lucide-react';
import { BookCard } from './components/BookCard';
import { CartDrawer } from './components/CartDrawer';
import { CategoryFilter, type FilterCategory } from './components/CategoryFilter';
import { PolicyModal, type PolicyTab } from './components/PolicyModal';
import { BOOKS } from './data/books';
import type { Book } from './types/store';

export function App() {
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState<Book[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyTab | null>(null);

  const counts = useMemo<Record<FilterCategory, number>>(() => {
    const byCat: Record<FilterCategory, number> = {
      All: BOOKS.length,
      'JEE/NEET': 0,
      Engineering: 0,
      Trading: 0,
      Test: 0,
    };
    for (const book of BOOKS) {
      byCat[book.category] += 1;
    }
    return byCat;
  }, []);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BOOKS.filter((book) => {
      const matchesCategory =
        selectedCategory === 'All' || book.category === selectedCategory;
      const matchesQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const cartIdSet = useMemo(
    () => new Set(cartItems.map((item) => item.id)),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.sellingPrice, 0),
    [cartItems]
  );

  const handleToggleCart = (book: Book) => {
    setCartItems((prev) => {
      const exists = prev.some((item) => item.id === book.id);
      if (exists) {
        return prev.filter((item) => item.id !== book.id);
      }
      return [...prev, book];
    });
  };

  const handleRemoveItem = (bookId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== bookId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900">
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Compact Header & Bag Trigger (Single-Page, No Duplicate Navbar) */}
        <header className="flex flex-col gap-4 border-b border-stone-300 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-800">
              EKR e-Book Store
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl">
              Study &amp; Reference PDFs
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              Select one or more books and pay once via Razorpay. Links are sent straight to your email.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center justify-between gap-4 rounded-lg border border-stone-900 bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800 sm:justify-start cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-amber-400" />
              <span>Bag ({cartItems.length})</span>
            </span>
            <span className="border-l border-stone-700 pl-3 font-bold tabular-nums text-amber-300">
              ₹{cartTotal}
            </span>
          </button>
        </header>

        {/* Search & Category Controls */}
        <section className="mt-6 space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by book title or subject..."
              aria-label="Search books"
              className="w-full rounded-md border border-stone-300 bg-white py-2 pr-9 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-800 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <CategoryFilter
            selected={selectedCategory}
            onSelect={setSelectedCategory}
            counts={counts}
          />
        </section>

        {/* Book Grid */}
        <section aria-label="Book catalog" className="mt-6">
          {filteredBooks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-stone-300 bg-white py-14 text-center">
              <p className="text-sm font-medium text-stone-700">
                No books match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-3 rounded border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {filteredBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  inCart={cartIdSet.has(book.id)}
                  onToggleCart={handleToggleCart}
                />
              ))}
            </div>
          )}
        </section>

        {/* Bottom Floating Checkout Strip When Items Are Selected */}
        {cartItems.length > 0 && !isCartOpen && (
          <div className="sticky bottom-4 z-30 mt-8 flex items-center justify-between gap-4 rounded-lg border border-stone-900 bg-stone-900 px-4 py-3 text-white shadow-lg">
            <div className="text-xs sm:text-sm tabular-nums">
              <span className="font-semibold">{cartItems.length}</span> book
              {cartItems.length > 1 ? 's' : ''} selected •{' '}
              <span className="font-bold text-amber-300">₹{cartTotal}</span> total
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="rounded-md bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 sm:text-sm cursor-pointer"
            >
              Proceed to Pay
            </button>
          </div>
        )}

        {/* Footer with Legal Policy Links */}
        <footer className="mt-12 border-t border-stone-300 pt-5 text-xs text-stone-500">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-3">
            <button
              type="button"
              onClick={() => setActivePolicy('terms')}
              className="font-medium text-stone-700 underline underline-offset-2 hover:text-stone-950 cursor-pointer"
            >
              Terms of Service
            </button>
            <span aria-hidden="true">•</span>
            <button
              type="button"
              onClick={() => setActivePolicy('privacy')}
              className="font-medium text-stone-700 underline underline-offset-2 hover:text-stone-950 cursor-pointer"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">•</span>
            <button
              type="button"
              onClick={() => setActivePolicy('refund')}
              className="font-medium text-stone-700 underline underline-offset-2 hover:text-stone-950 cursor-pointer"
            >
              Refund Policy
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              Support:{' '}
              <a
                href="mailto:earth.kumar.roy9752@gmail.com"
                className="font-medium text-stone-700 underline underline-offset-2 hover:text-stone-950"
              >
                earth.kumar.roy9752@gmail.com
              </a>
            </div>
            <div>EKR e-Book Store • Earth Kumar Roy (E.K.R.)</div>
          </div>
        </footer>
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <PolicyModal
        activeTab={activePolicy}
        onSelectTab={setActivePolicy}
        onClose={() => setActivePolicy(null)}
      />
    </div>
  );
}

export default App;