import { useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Info, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { BookCard } from './components/BookCard';
import { CartDrawer } from './components/CartDrawer';
import { CategoryFilter, type SectionCategory } from './components/CategoryFilter';
import { PolicyModal, type PolicyTab } from './components/PolicyModal';
import { BOOKS } from './data/books';
import type { Book, BookCategory } from './types/store';

const SECTION_ORDER: BookCategory[] = ['JEE/NEET', 'Engineering', 'Trading', 'Test'];

const SECTION_META: Record<BookCategory, { title: string; subtitle: string }> = {
  'JEE/NEET': {
    title: 'JEE / NEET Section',
    subtitle: 'Physics, Chemistry, and Mathematics titles for entrance preparation.',
  },
  Engineering: {
    title: 'Engineering Section',
    subtitle: 'Core electrical, computer architecture, electronics, and mechanical references.',
  },
  Trading: {
    title: 'Trading & Markets Section',
    subtitle: 'Chart patterns, market structure, technical analysis, and investing books.',
  },
  Test: {
    title: 'Sample / ₹1 Section',
    subtitle: 'Low-cost ₹1 sample and test editions.',
  },
};

export function App() {
  const [activeSectionTab, setActiveSectionTab] = useState<SectionCategory>('JEE/NEET');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState<Book[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyTab | null>(null);

  const sectionRefs = useRef<Record<BookCategory, HTMLElement | null>>({
    'JEE/NEET': null,
    Engineering: null,
    Trading: null,
    Test: null,
  });

  const counts = useMemo<Record<SectionCategory, number>>(() => {
    const byCat: Record<SectionCategory, number> = {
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

  const booksBySection = useMemo<Record<BookCategory, Book[]>>(() => {
    const q = searchQuery.trim().toLowerCase();
    const grouped: Record<BookCategory, Book[]> = {
      'JEE/NEET': [],
      Engineering: [],
      Trading: [],
      Test: [],
    };
    for (const book of BOOKS) {
      const matchesQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q);
      if (matchesQuery) {
        grouped[book.category].push(book);
      }
    }
    return grouped;
  }, [searchQuery]);

  const totalMatchingBooks = useMemo(
    () => SECTION_ORDER.reduce((sum, cat) => sum + booksBySection[cat].length, 0),
    [booksBySection]
  );

  const cartIdSet = useMemo(
    () => new Set(cartItems.map((item) => item.id)),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.sellingPrice, 0),
    [cartItems]
  );

  const handleSelectSection = (category: SectionCategory) => {
    setActiveSectionTab(category);
    const el = sectionRefs.current[category];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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

  const activeBookInCart = activeBook ? cartIdSet.has(activeBook.id) : false;
  const activeBookDiscount = activeBook
    ? Math.max(
        0,
        Math.round(
          ((activeBook.marketPrice - activeBook.sellingPrice) / activeBook.marketPrice) * 100
        )
      )
    : 0;

  return (
    <div
      className="min-h-screen bg-[#faf8f5] text-stone-900"
      style={{ fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Top Editorial Masthead with Rotating 3D Cube (Single-Page, No Duplicate Navbar) */}
        <header className="rounded-2xl border border-stone-300/90 border-t-4 border-t-amber-700 bg-white px-5 py-6 shadow-xs sm:px-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              {/* Rotating 3D Cube Stage */}
              <div
                aria-hidden="true"
                className="ekr-cube-scene flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-[#1c1917] shadow-inner"
              >
                <div className="h-[52px] w-[52px]">
                  <div className="ekr-cube">
                    <div className="ekr-cube-face ekr-cube-front" />
                    <div className="ekr-cube-face ekr-cube-back" />
                    <div className="ekr-cube-face ekr-cube-right" />
                    <div className="ekr-cube-face ekr-cube-left" />
                    <div className="ekr-cube-face ekr-cube-top" />
                    <div className="ekr-cube-face ekr-cube-bottom" />
                  </div>
                </div>
              </div>

              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-800">
                    Digital Catalog
                  </span>
                  <span className="h-1 w-1 rounded-full bg-stone-300" aria-hidden="true" />
                  <span className="text-[11px] font-medium tracking-wide text-stone-500">
                    {BOOKS.length} Curated Titles
                  </span>
                </div>

                <h1
                  className="mt-1.5 text-[34px] font-bold leading-[1.08] tracking-tight text-stone-950 sm:text-[48px]"
                  style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                >
                  EKR Ebookstore
                </h1>

                <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-[15px]">
                  Browse section by section, add multiple titles to your bag, and complete one
                  Razorpay payment for instant email delivery.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex shrink-0 items-center justify-between gap-4 rounded-lg border border-stone-900 bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-stone-800 sm:justify-start cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-amber-400" />
                <span>Bag ({cartItems.length})</span>
              </span>
              <span className="border-l border-stone-700 pl-3.5 text-base font-bold tabular-nums text-amber-300">
                ₹{cartTotal}
              </span>
            </button>
          </div>

          {/* Custom Order Callout Inside Top Block */}
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-[#fffbeb] px-3.5 py-2.5 text-xs sm:text-[13px] text-stone-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" />
            <p className="leading-relaxed">
              Looking for a title not listed here? Use{' '}
              <strong className="font-semibold text-stone-950">
                Order Ebook &amp; Track Status
              </strong>{' '}
              from the top navigation bar above to place a custom request and track your order.
            </p>
          </div>
        </header>

        {/* Search & Section Jump Tabs */}
        <section className="mt-6 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles across sections..."
                aria-label="Search books"
                className="w-full rounded-lg border border-stone-300 bg-white py-2 pr-9 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-800 focus:outline-none"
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

            <p className="text-xs font-medium text-stone-500">
              Click any cover or title to inspect details
            </p>
          </div>

          <CategoryFilter
            selected={activeSectionTab}
            onSelectSection={handleSelectSection}
            counts={counts}
          />
        </section>

        {/* Stacked Section Shelves */}
        <div className="mt-8 space-y-12">
          {totalMatchingBooks === 0 ? (
            <div className="rounded-lg border border-dashed border-stone-300 bg-white py-14 text-center">
              <p className="text-sm font-medium text-stone-700">
                No books match &ldquo;{searchQuery.trim()}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-3 rounded border border-stone-300 px-3 py-1.5 text-xs font-semibold text-stone-800 hover:bg-stone-100 cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            SECTION_ORDER.map((category) => {
              const sectionBooks = booksBySection[category];
              if (sectionBooks.length === 0) return null;

              const meta = SECTION_META[category];
              return (
                <section
                  key={category}
                  ref={(node) => {
                    sectionRefs.current[category] = node;
                  }}
                  aria-label={meta.title}
                  className="scroll-mt-6"
                >
                  <div className="mb-4 flex flex-col gap-1 border-b border-stone-200 pb-2.5 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                      <h2
                        className="text-xl font-bold text-stone-950 sm:text-2xl"
                        style={{ fontFamily: "'Newsreader', Georgia, serif" }}
                      >
                        {meta.title}
                      </h2>
                      <p className="text-xs text-stone-500 sm:text-[13px]">{meta.subtitle}</p>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-stone-500">
                      {sectionBooks.length} {sectionBooks.length === 1 ? 'book' : 'books'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                    {sectionBooks.map((book) => (
                      <BookCard
                        key={book.id}
                        book={book}
                        inCart={cartIdSet.has(book.id)}
                        onToggleCart={handleToggleCart}
                        onOpenDetail={(selected) => setActiveBook(selected)}
                      />
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </div>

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
        <footer className="mt-14 border-t border-stone-300 pt-5 text-xs text-stone-500">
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

      {/* Clickable Book Detail Modal */}
      {activeBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeBook.title}
          onClick={() => setActiveBook(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-xl border border-stone-300 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 bg-[#faf8f5] px-5 py-3.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                {activeBook.category}
              </span>
              <button
                type="button"
                onClick={() => setActiveBook(null)}
                aria-label="Close book details"
                className="rounded border border-stone-300 p-1.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-[190px_1fr]">
              <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg border border-stone-200 bg-stone-100 p-2">
                <img
                  src={activeBook.coverImage}
                  alt={activeBook.title}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold leading-snug text-stone-950">
                    {activeBook.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-baseline gap-2.5 tabular-nums">
                    <span className="text-2xl font-bold text-stone-950">
                      ₹{activeBook.sellingPrice}
                    </span>
                    <span className="text-sm text-stone-400 line-through">
                      ₹{activeBook.marketPrice}
                    </span>
                    {activeBookDiscount > 0 && (
                      <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
                        {activeBookDiscount}% off
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 rounded-lg border border-stone-200 bg-[#faf8f5] p-3 text-xs text-stone-600">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-amber-800" />
                      <span>Format: Digital PDF (sent to your email after payment)</span>
                    </div>
                    <p className="leading-relaxed">
                      Combine with any other titles in your bag for a single Razorpay checkout.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggleCart(activeBook)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                      activeBookInCart
                        ? 'border border-stone-800 bg-stone-100 text-stone-900 hover:bg-stone-200'
                        : 'bg-amber-700 text-white hover:bg-amber-800'
                    }`}
                  >
                    {activeBookInCart ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>In Bag — Remove</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>Add to Bag</span>
                      </>
                    )}
                  </button>

                  {cartItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBook(null);
                        setIsCartOpen(true);
                      }}
                      className="rounded-lg border border-stone-900 bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 cursor-pointer"
                    >
                      Bag ({cartItems.length})
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
