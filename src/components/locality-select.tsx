"use client";

import { useState } from "react";
import { getLandmarksForLocality, VADODARA_LOCALITIES } from "@/lib/vadodara";
import { cn } from "@/lib/utils";

export function LocalitySelect({
  id,
  value,
  onChange,
  required = true,
  placeholder = "Choose locality",
  showHint = false,
  className,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  showHint?: boolean;
  className?: string;
}) {
  const zones = [...new Set(VADODARA_LOCALITIES.map((area) => area.zone))];
  const hints = showHint && value ? getLandmarksForLocality(value).slice(0, 3) : [];
  return (
    <div>
      <select
        id={id}
        className={cn("field", className)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
      >
        <option value="">{placeholder}</option>
        {zones.map((zone) => (
          <optgroup key={zone} label={zone === "Office & IT Hubs" ? "Office & IT Hubs" : `${zone} Vadodara`}>
            {VADODARA_LOCALITIES.filter((area) => area.zone === zone).map((area) => (
              <option key={area.name} value={area.name}>
                {area.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {hints.length > 0 && (
        <p className="muted mt-1.5 text-[11px] leading-4">
          Key spots: {hints.join(" · ")}
        </p>
      )}
    </div>
  );
}

export function LandmarkSelect({
  id,
  locality,
  value,
  onChange,
  mode,
  className,
  placeholder,
}: {
  id: string;
  locality: string;
  value: string;
  onChange: (value: string) => void;
  mode: "search" | "offer";
  className?: string;
  placeholder?: string;
}) {
  const landmarks = locality ? getLandmarksForLocality(locality) : [];
  const [customRequested, setCustomRequested] = useState(false);

  if (mode === "search") {
    return (
      <select
        id={id}
        className={cn("field", className)}
        value={landmarks.includes(value) ? value : ""}
        onChange={(event) => onChange(event.target.value)}
        disabled={!locality}
      >
        <option value="">
          {locality ? placeholder ?? `Any landmark in ${locality}` : "Choose area first"}
        </option>
        {landmarks.map((landmark) => (
          <option key={landmark} value={landmark}>
            {landmark}
          </option>
        ))}
      </select>
    );
  }

  const isPreset = landmarks.includes(value);
  const showCustomInput = customRequested || (Boolean(value) && !isPreset);
  const selectValue = isPreset ? value : showCustomInput ? "__custom__" : "";

  return (
    <div className="space-y-2">
      <select
        id={id}
        className={cn("field", className)}
        value={selectValue}
        disabled={!locality}
        onChange={(event) => {
          const picked = event.target.value;
          if (picked === "__custom__") {
            setCustomRequested(true);
            if (isPreset) onChange("");
          } else {
            setCustomRequested(false);
            onChange(picked);
          }
        }}
      >
        <option value="">
          {locality ? `Select landmark in ${locality} (optional)` : "Choose area first"}
        </option>
        {landmarks.map((landmark) => (
          <option key={landmark} value={landmark}>
            {landmark}
          </option>
        ))}
        <option value="__custom__">Other public landmark (type custom)</option>
      </select>
      {showCustomInput && (
        <input
          className="field"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder ?? `Enter a public landmark in ${locality || "this area"}`}
          maxLength={100}
        />
      )}
    </div>
  );
}
