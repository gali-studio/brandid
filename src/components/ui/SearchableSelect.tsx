import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SearchableOption {
  value: string;
  label: string;
  flag?: string;
  icon?: string;
}

interface Props {
  options: SearchableOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  searchPlaceholder?: string;
  className?: string;
}

const highlight = (text: string, query: string): ReactNode => {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark
        style={{
          background: "rgba(255,102,0,0.15)",
          color: "inherit",
          borderRadius: 2,
          padding: "0 2px",
        }}
      >
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
};

const SearchableSelect = ({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder = "Rechercher...",
  className = "",
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q)
    );
  }, [options, search]);

  // Click outside
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  // Escape & autofocus
  useEffect(() => {
    if (!isOpen) {
      setSearch("");
      setActiveIndex(-1);
      return;
    }
    const t = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(t);
  }, [isOpen]);

  // Reset active index when filter changes
  useEffect(() => {
    setActiveIndex(filtered.length > 0 ? 0 : -1);
  }, [search, filtered.length]);

  // Scroll active option into view
  useEffect(() => {
    if (activeIndex < 0 || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(
      `[data-idx="${activeIndex}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const choose = (opt: SearchableOption) => {
    onChange(opt.value);
    setIsOpen(false);
  };

  const handleTriggerKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  const handleListKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const opt = filtered[activeIndex];
      if (opt) choose(opt);
    }
  };

  const renderEmoji = (opt: SearchableOption) => opt.flag || opt.icon || "";

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Trigger */}
      <button
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={placeholder}
        onClick={() => setIsOpen((v) => !v)}
        onKeyDown={handleTriggerKey}
        className="bg-[#F5F4F2] border border-[rgba(0,0,0,0.06)] rounded-2xl px-4 py-3 text-sm cursor-pointer w-full flex items-center justify-between gap-2 text-left hover:bg-[#F0EFEC] focus:outline-none focus:border-[rgba(255,102,0,0.3)] transition-colors"
      >
        {selected ? (
          <span className="flex items-center gap-2.5 min-w-0">
            {renderEmoji(selected) && (
              <span className="text-base w-6 text-center flex-shrink-0">
                {renderEmoji(selected)}
              </span>
            )}
            <span className="text-sm text-[#1A1A18] truncate">
              {selected.label}
            </span>
          </span>
        ) : (
          <span className="text-sm text-[#9E9A97] truncate">{placeholder}</span>
        )}
        <ChevronDown
          className={`h-4 w-4 text-[#9E9A97] flex-shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          className="absolute left-0 z-[200] w-full bg-white rounded-2xl overflow-hidden border border-[rgba(0,0,0,0.08)] flex flex-col"
          style={{
            top: "calc(100% + 6px)",
            maxHeight: 300,
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          }}
          onKeyDown={handleListKey}
        >
          {/* Search */}
          <div className="flex-shrink-0 p-3 border-b border-[rgba(0,0,0,0.06)] bg-white">
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="bg-[#F5F4F2] rounded-xl px-4 py-2.5 text-sm w-full text-[#1A1A18] placeholder:text-[#9E9A97] outline-none border-none"
              style={{ fontFamily: "inherit" }}
            />
          </div>

          {/* List */}
          <div
            ref={listRef}
            role="listbox"
            className="searchable-select-list flex-1 overflow-y-auto"
          >
            {filtered.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-[#9E9A97]">
                  Aucun résultat pour «&nbsp;{search}&nbsp;»
                </p>
              </div>
            ) : (
              filtered.map((opt, i) => {
                const isSelected = opt.value === value;
                const isActive = i === activeIndex;
                return (
                  <div
                    key={opt.value}
                    data-idx={i}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => choose(opt)}
                    onMouseEnter={() => setActiveIndex(i)}
                    className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer text-sm text-[#1A1A18] transition-colors ${
                      isSelected
                        ? "bg-[rgba(255,102,0,0.04)]"
                        : isActive
                        ? "bg-[#F5F4F2]"
                        : "hover:bg-[#F5F4F2]"
                    }`}
                  >
                    {renderEmoji(opt) && (
                      <span className="text-base w-6 text-center flex-shrink-0">
                        {renderEmoji(opt)}
                      </span>
                    )}
                    <span className="text-sm flex-1 truncate">
                      {highlight(opt.label, search)}
                    </span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 text-[#FF6600] ml-auto flex-shrink-0" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
