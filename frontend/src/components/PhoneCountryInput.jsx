import { useState, useEffect, useRef } from "react";
import { COUNTRY_DIAL_CODES } from "../helpers/constants";

// Ordenados por longitud de indicativo descendente para coincidir primero +1787 antes que +1
const DIAL_CODES_BY_LENGTH = [...COUNTRY_DIAL_CODES].sort(
  (a, b) => b.dial.length - a.dial.length
);

export function parsePhoneValue(raw) {
  const str = (raw || "").trim();
  if (!str) {
    return { country: COUNTRY_DIAL_CODES[0], number: "" };
  }
  if (str.startsWith("+")) {
    const match = DIAL_CODES_BY_LENGTH.find((c) => str.startsWith(c.dial));
    if (match) {
      const rest = str.slice(match.dial.length).replace(/[^0-9]/g, "");
      return { country: match, number: rest };
    }
  }
  return { country: COUNTRY_DIAL_CODES[0], number: str.replace(/[^0-9]/g, "") };
}

export function formatPhoneWithFlag(raw) {
  const str = (raw || "").trim();
  if (!str) return "—";
  if (str.startsWith("+")) {
    const match = DIAL_CODES_BY_LENGTH.find((c) => str.startsWith(c.dial));
    if (match) {
      return `${match.flag} ${str}`;
    }
  }
  return str;
}

export function PhoneCountryInput({
  value = "",
  onChange,
  hasError = false,
  required = false,
  placeholder = "3001234567",
}) {
  const initial = parsePhoneValue(value);
  const [selectedCountry, setSelectedCountry] = useState(initial.country);
  const [localNumber, setLocalNumber] = useState(initial.number);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    const parsed = parsePhoneValue(value);
    if (value && value.trim().startsWith("+")) {
      setSelectedCountry(parsed.country);
    }
    setLocalNumber(parsed.number);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const emitChange = (country, digits) => {
    if (!digits) {
      onChange("");
    } else {
      onChange(`${country.dial} ${digits}`);
    }
  };

  const handleSelectCountry = (c) => {
    setSelectedCountry(c);
    setOpen(false);
    setSearch("");
    emitChange(c, localNumber);
  };

  const filteredCountries = COUNTRY_DIAL_CODES.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.dial.includes(q) ||
      c.code.toLowerCase().includes(q)
    );
  });

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <div
        className={`form-control ${hasError ? "is-invalid" : ""}`}
        style={{
          display: "flex",
          alignItems: "center",
          padding: 0,
          height: 44,
          overflow: "hidden",
        }}
      >
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          title={`${selectedCountry.name} (${selectedCountry.dial})`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            height: "100%",
            padding: "0 10px 0 12px",
            border: "none",
            borderRight: "1px solid var(--border)",
            background: "transparent",
            color: "var(--text-primary)",
            cursor: "pointer",
            fontSize: 13.5,
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: 16, lineHeight: 1 }}>{selectedCountry.flag}</span>
          <span>{selectedCountry.dial}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: "var(--text-secondary)" }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        <input
          type="tel"
          inputMode="numeric"
          required={required}
          value={localNumber}
          onChange={(e) => {
            const digits = e.target.value.replace(/[^0-9]/g, "");
            setLocalNumber(digits);
            emitChange(selectedCountry, digits);
          }}
          placeholder={placeholder}
          style={{
            flex: 1,
            minWidth: 0,
            height: "100%",
            border: "none",
            background: "transparent",
            padding: "0 12px",
            fontSize: 14,
            color: "var(--text-primary)",
            outline: "none",
          }}
        />
      </div>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            zIndex: 60,
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow)",
            padding: 8,
            width: 265,
          }}
        >
          <input
            type="text"
            className="form-control"
            style={{ height: 34, padding: "6px 10px", fontSize: 12.5, marginBottom: 6 }}
            placeholder="Buscar país o código (ej. Alemania, +49)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />

          <div style={{ maxHeight: 196, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
            {filteredCountries.length === 0 ? (
              <div style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", padding: 10 }}>
                Sin coincidencias
              </div>
            ) : (
              filteredCountries.map((c) => {
                const isSelected = c.code === selectedCountry.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelectCountry(c)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      border: "none",
                      borderRadius: 6,
                      padding: "6px 8px",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: 13,
                      fontWeight: isSelected ? 700 : 500,
                      background: isSelected ? "var(--ufps-red)" : "transparent",
                      color: isSelected ? "#fff" : "var(--text-primary)",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      <span style={{ fontSize: 16, lineHeight: 1 }}>{c.flag}</span>
                      <span>{c.name}</span>
                    </span>
                    <span style={{ fontSize: 12, opacity: isSelected ? 0.95 : 0.7, flexShrink: 0 }}>
                      {c.dial}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
