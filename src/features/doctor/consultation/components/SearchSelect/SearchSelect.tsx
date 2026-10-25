"use client";

import { useEffect, useRef, useState } from "react";
import { IconChevron } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { filterByQuery } from "@/utils/string.utils";
import styles from "./SearchSelect.module.scss";

type SearchSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
  /** Shows a search box above the options. */
  searchable?: boolean;
  /** Lets the doctor add a typed value that isn't in the list. */
  allowCustom?: boolean;
  /** Always shows the placeholder: used by "add a chip" pickers. */
  clearOnSelect?: boolean;
};

/** Dropdown with optional search and free-text entry. */
export function SearchSelect({
  value,
  onChange,
  options,
  placeholder,
  searchable = true,
  allowCustom = false,
  clearOnSelect = false,
}: SearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const { select } = CONSULTATION_CONFIG;

  // Close on outside click; focus the search box when opening.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (rootRef.current?.contains(event.target as Node)) return;
      setOpen(false);
      setQuery("");
    }
    document.addEventListener("mousedown", onPointerDown);
    if (searchable) searchRef.current?.focus();
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open, searchable]);

  function close() {
    setOpen(false);
    setQuery("");
  }

  function pick(option: string) {
    onChange(option);
    close();
  }

  const filtered = filterByQuery(options, query);
  const typed = query.trim();
  const showCustom =
    allowCustom && typed && !options.some((o) => o.toLowerCase() === typed.toLowerCase());
  const shown = clearOnSelect ? "" : value;

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={(e) => e.key === "Escape" && close()}
        className={styles.trigger}
      >
        <span className={shown ? styles.value : styles.placeholder}>{shown || placeholder}</span>
        <IconChevron className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`} />
      </button>

      {open && (
        <div className={styles.menu}>
          {searchable && (
            <div className={styles.searchWrap}>
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") close();
                  if (e.key === "Enter" && (filtered[0] ?? (showCustom && typed))) {
                    e.preventDefault();
                    pick(filtered[0] ?? typed);
                  }
                }}
                placeholder={select.search}
                className={styles.search}
              />
            </div>
          )}
          <div className={styles.options} role="listbox">
            {showCustom && (
              <button type="button" onClick={() => pick(typed)} className={styles.custom}>
                <strong>{select.add}</strong> “{typed}”
              </button>
            )}
            {filtered.map((option) => (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={option === shown}
                onClick={() => pick(option)}
                className={`${styles.option} ${option === shown ? styles.selected : ""}`}
              >
                {option}
              </button>
            ))}
            {filtered.length === 0 && !showCustom && (
              <div className={styles.empty}>{select.noMatches}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
