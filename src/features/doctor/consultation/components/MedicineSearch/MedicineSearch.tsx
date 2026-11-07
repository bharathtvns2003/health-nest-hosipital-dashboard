"use client";

import { useEffect, useRef, useState } from "react";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { useListbox } from "@/hooks/listbox.hooks";
import type { MedicineMaster, MedicineOption } from "../../consultation.types";
import styles from "./MedicineSearch.module.scss";

type MedicineSearchProps = {
  value: string;
  options: MedicineOption[];
  note: string | null;
  disabled?: boolean;
  onQuery: (value: string) => void;
  onPick: (name: string, master: MedicineMaster | null) => void;
  onClose: () => void;
};

/** Type-ahead over the medicine catalogue; a typed name is always accepted (the catalogue may be empty). */
export function MedicineSearch({ value, options, note, disabled = false, onQuery, onPick, onClose }: MedicineSearchProps) {
  const root = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(value);
  const [open, setOpen] = useState(false);
  const { medicinePlaceholders, limits, medicineSearchNotes } = CONSULTATION_CONFIG;
  const isOpen = open && options.length > 0;

  const close = () => {
    setOpen(false);
    onClose();
  };
  const pick = (option: MedicineOption) => {
    setText(option.name);
    setOpen(false);
    onPick(option.name, option.master);
  };
  const list = useListbox({
    count: options.length,
    isOpen,
    onOpen: () => {
      setOpen(true);
      onQuery(text);
    },
    onPick: (index) => pick(options[index]),
    onClose: close,
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (root.current?.contains(event.target as Node)) return;
      setOpen(false);
      onClose();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, onClose]);

  return (
    <div ref={root} className={styles.root}>
      <input
        {...list.inputProps}
        value={text}
        disabled={disabled}
        maxLength={limits.medicineName}
        placeholder={medicinePlaceholders.name}
        aria-label={medicinePlaceholders.name}
        aria-busy={note === medicineSearchNotes.searching}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          list.resetHighlight();
          onQuery(e.target.value);
        }}
        onFocus={() => {
          setOpen(true);
          onQuery(text);
        }}
        className={styles.input}
      />
      {isOpen && (
        <div className={styles.menu}>
          <div {...list.listProps} aria-label={medicinePlaceholders.name}>
            {options.map((option, i) => (
              <div
                key={option.key}
                {...list.optionProps(i)}
                className={`${styles.option} ${list.isActive(i) ? styles.active : ""}`}
              >
                <span className={styles.label}>{option.label}</span>
                {option.meta && <span className={styles.meta}>{option.meta}</span>}
              </div>
            ))}
          </div>
          {note && (
            <p className={styles.note} role="status">
              {note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
