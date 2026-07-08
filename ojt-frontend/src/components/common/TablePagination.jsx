import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const useClientPagination = (items, itemsPerPage = 6) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  
  React.useEffect(() => {
    // Reset to page 1 if items change/filter
    setCurrentPage(1);
  }, [items.length]);

  const totalPages = Math.ceil(items.length / itemsPerPage);
  const paginatedItems = items.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return {
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems,
  };
};

export const TablePagination = ({ currentPage, totalPages, onChangePage }) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-between border-t border-neutral-100 px-4 py-4 sm:px-6">
      <div className="flex flex-1 justify-between sm:hidden">
        <button
          onClick={() => onChangePage(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1}
          className="relative inline-flex items-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          Previous
        </button>
        <button
          onClick={() => onChangePage(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="relative ml-3 inline-flex items-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          Next
        </button>
      </div>
      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-neutral-500 font-medium">
            Page <span className="font-bold text-neutral-800">{currentPage}</span> of{' '}
            <span className="font-bold text-neutral-800">{totalPages}</span>
          </p>
        </div>
        <div>
          <nav className="isolate inline-flex -space-x-px rounded-xl shadow-sm bg-neutral-50/50 p-1 border border-neutral-100" aria-label="Pagination">
            <button
              onClick={() => onChangePage(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center rounded-lg p-1.5 text-neutral-500 hover:bg-white hover:text-neutral-700 disabled:opacity-40 disabled:hover:bg-transparent transition-all duration-200"
            >
              <span className="sr-only">Previous</span>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            
            {getPageNumbers().map((page) => (
              <button
                key={page}
                onClick={() => onChangePage(page)}
                aria-current={currentPage === page ? 'page' : undefined}
                className={`relative inline-flex items-center rounded-lg px-3 py-1 text-xs font-bold transition-all duration-200 ${
                  currentPage === page
                    ? 'bg-primary text-white shadow-premium shadow-primary-500/10'
                    : 'text-neutral-500 hover:bg-white hover:text-neutral-700'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => onChangePage(Math.min(currentPage + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="relative inline-flex items-center rounded-lg p-1.5 text-neutral-500 hover:bg-white hover:text-neutral-700 disabled:opacity-40 disabled:hover:bg-transparent transition-all duration-200"
            >
              <span className="sr-only">Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default TablePagination;
