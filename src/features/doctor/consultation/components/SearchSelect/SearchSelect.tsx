"use client";

import { useEffect, useRef, useState } from "react";
import { IconChevron } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { useListbox } from "@/hooks/listbox.hooks";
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

/**
 * Dropdown with optional search and free-text entry. Works from the keyboard: ↓ opens it,
 * ↑ ↓ move, Enter picks, Escape closes. With search on, typing filters and focus stays in
 * the search box; without it, the trigger itself is the combobox.
 */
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
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { select } = CONSULTATION_CONFIG;

  const filtered = filterByQuery(options, query);
  const typed = query.trim();
  const showCustom = Boolean(allowCustom && typed && !options.some((o) => o.toLowerCase() === typed.toLowerCase()));
  // The "Add …" entry is the first option, so the keyboard reaches it like any other.
  const items = showCustom ? [typed, ...filtered] : filtered;
  const shown = clearOnSelect ? "" : value;

  function close() {
    setOpen(false);
    setQuery("");
  }

  function pick(option: string) {
    onChange(option);
    close();
    triggerRef.current?.focus();
  }

  const list = useListbox({
    count: items.length,
    isOpen: open,
    onOpen: () => setOpen(true),
    onPick: (index) => pick(items[index]),
    onClose: () => {
      close();
      triggerRef.current?.focus();
    },
  });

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

  const triggerKeys = searchable
    ? {
        "aria-haspopup": "listbox" as const,
        "aria-expanded": open,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        },
      }
    : list.inputProps;

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={triggerRef}
        type="button"
        {...triggerKeys}
        aria-label={placeholder}
        onClick={() => (open ? close() : setOpen(true))}
        className={styles.trigger}
      >
        <span className={shown ? styles.value : styles.placeholder}>{shown || placeholder}</span>
        <IconChevron className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`} aria-hidden />
      </button>

      {open && (
        <div className={styles.menu}>
          {searchable && (
            <div className={styles.searchWrap}>
              <input
                ref={searchRef}
                {...list.inputProps}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  list.resetHighlight();
                }}
                placeholder={select.search}
                aria-label={select.search}
                className={styles.search}
              />
            </div>
          )}
          <div {...list.listProps} aria-label={placeholder} className={styles.options}>
            {items.map((option, i) => {
              const isCustom = showCustom && i === 0;
              return (
                <div
                  key={isCustom ? `custom-${option}` : option}
                  {...list.optionProps(i)}
                  className={`${isCustom ? styles.custom : styles.option} ${option === shown ? styles.selected : ""} ${
                    list.isActive(i) ? styles.active : ""
                  }`}
                >
                  {isCustom ? (
                    <>
                      <strong>{select.add}</strong> “{option}”
                    </>
                  ) : (
                    option
                  )}
                </div>
              );
            })}
            {items.length === 0 && <div className={styles.empty}>{select.noMatches}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
