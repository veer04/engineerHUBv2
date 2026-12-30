import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import "./paginationnewcompsaif.css";

function buildPageWindow(current, total) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push("...");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push("...");
  items.push(total);
  return items;
}

export default function PaginationCompNewSaif({
  className = "",
  pages = 1,
  currentPage = 1,
  setCurrentPage,
}) {
  const handlePageChange = (page) => {
    if (page >= 1 && page <= pages && page !== currentPage) {
      setCurrentPage(page);
    }
  };

  if (pages <= 1) return null;

  const pageItems = buildPageWindow(currentPage, pages);

  return (
    <div className={`pagination-container-saif ${className}`}>
      <div className="pagination-content-saif">
        <button
          type="button"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="pagination-button"
          aria-label="Previous page"
        >
          <FiChevronLeft size={14} />
        </button>

        {pageItems.map((item, idx) =>
          item === "..." ? (
            <span key={`ellipsis-${idx}`} className="pagination-ellipsis">
              …
            </span>
          ) : (
            <button
              type="button"
              key={item}
              onClick={() => handlePageChange(item)}
              className={`pagination-number ${
                currentPage === item ? "active" : ""
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= pages}
          className="pagination-button"
          aria-label="Next page"
        >
          <FiChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
