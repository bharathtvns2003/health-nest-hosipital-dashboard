import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

type ListboxOptions = {
  /** How many options are currently shown. */
  count: number;
  isOpen: boolean;
  onOpen: () => void;
  onPick: (index: number) => void;
  onClose: () => void;
};

/**
 * Keyboard and ARIA wiring for a dropdown list (the WAI-ARIA combobox / listbox pattern):
 * ↑ ↓ Home End move the highlight, Enter picks it, Escape closes, ↓ opens a closed list.
 * Spread `inputProps` on the focused element, `listProps` on the list and
 * `optionProps(i)` on each option. Focus stays on the input; the highlighted option is
 * announced through aria-activedescendant.
 */
export function useListbox({ count, isOpen, onOpen, onPick, onClose }: ListboxOptions) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState(0);
  // Clamped while rendering, so a shorter list never points past its end.
  const active = count === 0 ? -1 : Math.min(highlight, count - 1);
  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;

  // Keep the highlighted option visible when the list scrolls.
  useEffect(() => {
    if (!isOpen || active < 0) return;
    listRef.current?.querySelector(`#${CSS.escape(optionId(active))}`)?.scrollIntoView({ block: "nearest" });
  });

  const move = (to: number) => setHighlight(count === 0 ? 0 : (to + count) % count);

  const onKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!isOpen) {
          onOpen();
          setHighlight(0);
        } else move(active + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (isOpen) move(active - 1);
        break;
      case "Home":
        if (isOpen) {
          event.preventDefault();
          setHighlight(0);
        }
        break;
      case "End":
        if (isOpen) {
          event.preventDefault();
          setHighlight(count - 1);
        }
        break;
      case "Enter":
        if (isOpen && active >= 0) {
          event.preventDefault();
          onPick(active);
        }
        break;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          onClose();
        }
        break;
    }
  };

  return {
    /** Back to the first option, e.g. after the text changes. */
    resetHighlight: () => setHighlight(0),
    inputProps: {
      role: "combobox" as const,
      "aria-expanded": isOpen,
      "aria-controls": listId,
      "aria-autocomplete": "list" as const,
      "aria-activedescendant": isOpen && active >= 0 ? optionId(active) : undefined,
      onKeyDown,
    },
    listProps: { id: listId, role: "listbox" as const, ref: listRef },
    optionProps: (index: number) => ({
      id: optionId(index),
      role: "option" as const,
      "aria-selected": index === active,
      // Keep focus in the input: a mouse press on an option must not blur it first.
      onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault(),
      onMouseEnter: () => setHighlight(index),
      onClick: () => onPick(index),
    }),
    isActive: (index: number) => index === active,
  };
}
