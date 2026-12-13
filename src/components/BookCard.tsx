import { Check, Eye, Plus, Trash2 } from 'lucide-react';
import type { Book } from '../types/store';

interface BookCardProps {
  book: Book;
  inCart: boolean;
  onToggleCart: (book: Book) => void;
  onOpenDetail: (book: Book) => void;
}

export function BookCard({ book, inCart, onToggleCart, onOpenDetail }: BookCardProps) {
  const discountPercent = Math.max(
    0,
    Math.round(((book.marketPrice - book.sellingPrice) / book.marketPrice) * 100)
  );

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-stone-300/90 bg-white p-3.5 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-stone-500 hover:shadow-sm">
      <div>
        <button
          type="button"
          onClick={() => onOpenDetail(book)}
          className="relative mb-3 flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg border border-stone-200 bg-[#f5f2ec] text-left transition-colors group-hover:border-stone-300 cursor-pointer"
          aria-label={`View details for ${book.title}`}
        >
          <img
            src={book.coverImage}
            alt={book.title}
            loading="lazy"
            className="h-full w-full object-contain p-2 transition-transform duration-200 group-hover:scale-[1.02]"
          />
          {discountPercent > 0 && (
            <span className="absolute top-2 left-2 rounded border border-amber-300 bg-amber-50/95 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-900">
              {discountPercent}% off
            </span>
          )}
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded bg-stone-900/80 px-2 py-1 text-[11px] font-medium text-white opacity-90 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
            <Eye className="h-3 w-3" />
            <span>Details</span>
          </span>
        </button>

        <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800/90">
          {book.category}
        </p>
        <button
          type="button"
          onClick={() => onOpenDetail(book)}
          className="mt-1 block text-left cursor-pointer"
        >
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-stone-900 group-hover:text-amber-900">
            {book.title}
          </h3>
        </button>
      </div>

      <div className="mt-4 border-t border-stone-100 pt-3">
        <div className="mb-3 flex items-baseline gap-2 tabular-nums">
          <span className="text-base font-bold text-stone-950">₹{book.sellingPrice}</span>
          <span className="text-xs text-stone-400 line-through">₹{book.marketPrice}</span>
        </div>

        <button
          type="button"
          onClick={() => onToggleCart(book)}
          className={`flex w-full items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            inCart
              ? 'border-stone-800 bg-stone-100 text-stone-900 hover:border-red-300 hover:bg-red-50 hover:text-red-700'
              : 'border-amber-700 bg-amber-700 text-white hover:bg-amber-800'
          }`}
        >
          {inCart ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Added</span>
              <Trash2 className="ml-auto h-3.5 w-3.5 opacity-70" />
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}