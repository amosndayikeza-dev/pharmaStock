// ============================================================
// Champ de sélection avec recherche (Combobox)
// - Input texte + menu déroulant filtrable
// - Affiche le label de l'option sélectionnée quand fermé
// - Filtre au fil de la frappe quand ouvert
// ============================================================
import { useEffect, useRef, useState } from "react";

export default function Combobox({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Rechercher...",
  required = false,
  error = "",
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(null);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const selected = options.find((o) => String(o.value) === String(value));
  const displayValue = query !== null ? query : selected?.label || "";

  // Ferme le menu au clic extérieur
  useEffect(() => {
    function onClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        setQuery(null);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Filtrage des options
  const filtered =
    query !== null && query !== ""
      ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()))
      : options;

  function handleSelect(option) {
    onChange(String(option.value));
    setOpen(false);
    setQuery(null);
    if (inputRef.current) inputRef.current.blur();
  }

  return (
    <div className="flex flex-col gap-1.5 relative" ref={wrapperRef}>
      {label && (
        <label className="flex items-center gap-1 font-label text-label-lg text-text-primary">
          {label}
          {required && (
            <span className="text-light-error" aria-hidden="true">*</span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        <span
          className="material-symbols-outlined text-[18px] text-text-secondary absolute left-3 pointer-events-none"
          aria-hidden="true"
        >
          search
        </span>
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          value={displayValue}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          className="w-full rounded bg-surface-card border border-light-outline pl-10 pr-9 py-2.5 font-body text-body-md text-text-primary placeholder:text-text-secondary focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none disabled:bg-light-surface-container-low disabled:cursor-not-allowed"
        />
        <button
          type="button"
          aria-label="Ouvrir la liste"
          disabled={disabled}
          onClick={() => {
            setOpen((v) => !v);
            setQuery(null);
            if (!open && inputRef.current) inputRef.current.focus();
          }}
          className="absolute right-2.5 text-text-secondary hover:text-text-primary p-1"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            expand_more
          </span>
        </button>
      </div>

      {open && (
        <ul
          role="listbox"
          className="absolute z-30 top-full left-0 right-0 mt-1 bg-surface-card border border-border-subtle rounded-md shadow-md py-1 max-h-48 overflow-y-auto"
        >
          {filtered.length === 0 ? (
            <li className="px-3.5 py-2 font-body text-body-md text-text-secondary">
              Aucun résultat
            </li>
          ) : (
            filtered.map((o) => {
              const isSelected = String(o.value) === String(value);
              return (
                <li
                  key={o.value}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(o)}
                  className={
                    isSelected
                      ? "px-3.5 py-2 cursor-pointer bg-amber-soft font-body text-body-md text-text-primary"
                      : "px-3.5 py-2 cursor-pointer hover:bg-amber-soft font-body text-body-md text-text-primary"
                  }
                >
                  {o.label}
                </li>
              );
            })
          )}
        </ul>
      )}

      {error && (
        <span className="font-label text-label-md text-light-error">{error}</span>
      )}
    </div>
  );
}
