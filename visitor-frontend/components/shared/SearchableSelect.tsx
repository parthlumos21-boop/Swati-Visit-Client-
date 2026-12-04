"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Plus, Search, X } from "lucide-react";

export interface SearchableOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface SearchableSelectProps {
  id?: string;
  value: string;
  onChange: (value: string, option?: SearchableOption | null) => void;
  options: Array<string | SearchableOption>;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  loading?: boolean;
  disabled?: boolean;
  error?: boolean;
  onSearchChange?: (query: string) => void;
  onAddNew?: (name: string) => Promise<SearchableOption | string | void>;
  addNewLabel?: string;
}

export default function SearchableSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Select",
  searchPlaceholder = "Search...",
  emptyText = "No results",
  loading = false,
  disabled = false,
  error = false,
  onSearchChange,
  onAddNew,
  addNewLabel = "+ Add new",
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [addingInline, setAddingInline] = useState(false);
  const [newName, setNewName] = useState("");
  const [savingNew, setSavingNew] = useState(false);
  const [addError, setAddError] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);

  const normalizedOptions = useMemo<SearchableOption[]>(
    () =>
      options.map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const filteredOptions = useMemo(() => {
    if (onSearchChange) return normalizedOptions;
    const q = query.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel || "").toLowerCase().includes(q)
    );
  }, [normalizedOptions, query, onSearchChange]);

  const selectedOption = useMemo(
    () => normalizedOptions.find((opt) => opt.value === value) || null,
    [normalizedOptions, value]
  );

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery("");
        onSearchChange?.("");
        setActiveIndex(-1);
        setAddingInline(false);
        setAddError("");
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [onSearchChange]);

  useEffect(() => {
    if (isOpen && !addingInline) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  }, [isOpen, addingInline]);

  useEffect(() => {
    if (addingInline) {
      setTimeout(() => addInputRef.current?.focus(), 0);
    }
  }, [addingInline]);

  const handleSelect = (opt: SearchableOption) => {
    onChange(opt.value, opt);
    setIsOpen(false);
    setQuery("");
    onSearchChange?.("");
    setActiveIndex(-1);
    setAddingInline(false);
  };

  const handleCreateInline = async () => {
    if (!onAddNew || savingNew) return;
    const trimmed = newName.trim();
    if (!trimmed) {
      setAddError("Please enter a name.");
      return;
    }
    setSavingNew(true);
    setAddError("");
    try {
      const created = await onAddNew(trimmed);
      if (created) {
        const opt: SearchableOption =
          typeof created === "string" ? { value: created, label: created } : created;
        onChange(opt.value, opt);
      } else {
        onChange(trimmed);
      }
      setNewName("");
      setAddingInline(false);
      setIsOpen(false);
      setQuery("");
      onSearchChange?.("");
    } catch (err: unknown) {
      setAddError(err instanceof Error ? err.message : "Failed to add item.");
    } finally {
      setSavingNew(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!isOpen && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      setQuery("");
      onSearchChange?.("");
      setActiveIndex(-1);
      setAddingInline(false);
    } else if (!addingInline && e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0 ? -1 : (prev + 1) % filteredOptions.length
      );
    } else if (!addingInline && e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filteredOptions.length === 0
          ? -1
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (!addingInline && e.key === "Enter" && activeIndex >= 0 && filteredOptions[activeIndex]) {
      e.preventDefault();
      handleSelect(filteredOptions[activeIndex]);
    }
  };

  return (
    <div className="relative w-full" ref={containerRef} onKeyDown={handleKeyDown}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`w-full min-h-[40px] px-3 py-2 rounded-lg border bg-white text-left text-xs flex items-center justify-between gap-2 transition-colors focus:outline-none ${
          error
            ? "border-red-400 focus:border-[#C8102E]"
            : isOpen
            ? "border-[#C8102E] ring-1 ring-[#C8102E]/20"
            : "border-slate-200 hover:border-slate-300"
        } ${disabled ? "opacity-60 cursor-not-allowed bg-slate-50" : "cursor-pointer"}`}
      >
        <span className={`truncate ${selectedOption || value ? "text-slate-900" : "text-slate-400"}`}>
          {loading && !isOpen ? "Loading..." : selectedOption ? selectedOption.label : value || placeholder}
        </span>
        <span className="flex items-center space-x-1 flex-shrink-0">
          {value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                onChange("", null);
                setQuery("");
                onSearchChange?.("");
              }}
              className="p-0.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 text-slate-400 animate-spin" />
          ) : (
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          )}
        </span>
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-40 overflow-hidden"
        >
          <div className="p-2 border-b border-slate-100">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  onSearchChange?.(val);
                  setActiveIndex(0);
                }}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E]"
              />
            </div>
          </div>

          <div
            className="max-h-60 overflow-y-auto overscroll-contain py-1"
            style={{ scrollbarWidth: "thin" }}
          >
            {loading ? (
              <div className="px-3 py-3 text-center text-xs text-slate-400 flex items-center justify-center space-x-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Loading...</span>
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="px-3 py-3 text-center text-xs text-slate-400">
                {emptyText}
              </div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === activeIndex;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt)}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? "bg-red-50 text-[#C8102E] font-medium"
                        : isHighlighted
                        ? "bg-slate-100 text-slate-900"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate">{opt.label}</div>
                      {opt.sublabel && (
                        <div className="text-[11px] text-slate-400 truncate">
                          {opt.sublabel}
                        </div>
                      )}
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#C8102E] flex-shrink-0" />}
                  </button>
                );
              })
            )}
          </div>

          {onAddNew && (
            <div className="border-t border-slate-100 p-2 bg-slate-50/70">
              {addingInline ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={addInputRef}
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCreateInline();
                        }
                      }}
                      placeholder="Enter new item..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#C8102E]"
                    />
                    <button
                      type="button"
                      disabled={savingNew}
                      onClick={handleCreateInline}
                      className="px-2.5 py-1.5 rounded-lg bg-[#C8102E] hover:bg-[#A60D25] disabled:opacity-60 text-white text-[11px] flex-shrink-0"
                    >
                      {savingNew ? "..." : "Add"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddingInline(false);
                        setAddError("");
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
                      aria-label="Cancel add"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {addError && <p className="text-[11px] text-[#C8102E]">{addError}</p>}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setAddingInline(true);
                    setAddError("");
                  }}
                  className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-[#C8102E] hover:bg-red-50 flex items-center space-x-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{addNewLabel.replace(/^\+\s*/, "")}</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
