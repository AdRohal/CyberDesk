# CyberDesk Frontend Guide

## Technology Stack

- **React** 19 — UI framework
- **TypeScript** 5 — Type safety
- **Vite** 6 — Build tool
- **Tailwind CSS** 3 — Styling
- **shadcn/ui** — Component patterns
- **Framer Motion** — Animations
- **TanStack Query** — Data fetching and caching
- **React Router** 7 — Navigation
- **Zustand** — State management
- **Lucide Icons** — Icon library

## Project Layout

```
apps/desktop/src/
├── app/
│   ├── router.tsx         # Route definitions
│   ├── routes.ts          # Route configuration
│   └── layout/
│       ├── AppLayout.tsx  # Root layout
│       ├── Sidebar.tsx    # Navigation sidebar
│       ├── TopBar.tsx     # Header
│       └── ToastContainer.tsx
│
├── features/              # Feature modules
│   ├── dashboard/
│   │   ├── pages/
│   │   │   └── DashboardPage.tsx
│   │   ├── components/
│   │   │   └── WelcomeCard.tsx
│   │   └── hooks/
│   │
│   └── [feature-name]/ (follow same pattern)
│
├── shared/
│   ├── components/
│   │   ├── ui/            # Primitive components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── spinner.tsx
│   │   │   └── toast.tsx
│   │   └── providers/
│   │       ├── ThemeProvider.tsx
│   │       └── CommandPaletteProvider.tsx
│   │
│   ├── hooks/
│   │   ├── useTheme.ts
│   │   ├── useToast.ts
│   │   └── useKeyboardShortcuts.ts
│   │
│   ├── types/
│   │   └── index.ts       # Shared interfaces
│   │
│   ├── lib/
│   │   ├── utils.ts
│   │   ├── animations.ts
│   │   └── glass.ts
│   │
│   └── styles/
│       └── globals.css
│
├── stores/
│   └── uiStore.ts         # Ephemeral UI state
│
├── App.tsx
├── main.tsx
└── index.css
```

## State Management

### Zustand Store (Ephemeral UI State)

```typescript
// stores/uiStore.ts
import { create } from "zustand";

export interface UiState {
  toasts: Toast[];
  commandPaletteOpen: boolean;
  addToast: (toast: Toast) => void;
  removeToast: (id: string) => void;
  toggleCommandPalette: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  commandPaletteOpen: false,

  addToast: (toast) => set((state) => ({
    toasts: [...state.toasts, toast].slice(-5),
  })),

  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter((t) => t.id !== id),
  })),

  toggleCommandPalette: () => set((state) => ({
    commandPaletteOpen: !state.commandPaletteOpen,
  })),
}));
```

**Note**: This store contains only UI state. It survives page reloads during the session but is lost when the app closes. No persistence to localStorage.

### TanStack Query (In-Memory Caching)

```typescript
import { useQuery } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";

export function useDnsLookup(domain: string) {
  return useQuery({
    queryKey: ["dns", domain],
    queryFn: () =>
      invoke<DnsLookupResponse>("dns_lookup", {
        request: { domain },
      }),
    enabled: !!domain,
  });
}
```

Results are cached in RAM only. Cache is lost on app restart.

### React Context (Theme & Command Palette)

```typescript
// shared/components/providers/ThemeProvider.tsx
export const ThemeProviderContext = createContext<ThemeProviderState>();

export function ThemeProvider({ children }: Props) {
  const [theme, setTheme] = useState<Theme>("system");
  const [accentColor, setAccentColor] = useState<AccentColor>("blue");

  // Apply theme to DOM (in-memory)
  // No localStorage persistence
}
```

## Styling

### Tailwind CSS

Use Tailwind utility classes for layout and typography:

```typescript
<div className="flex items-center justify-between p-6 border rounded-lg">
  <h2 className="text-xl font-semibold">Results</h2>
  <button className="px-4 py-2 bg-primary text-white rounded">Export</button>
</div>
```

### CSS Variables (Theme)

Accent colors are CSS variables:

```css
/* Set by ThemeProvider */
:root {
  --primary: var(--accent-blue);
  --accent: var(--accent-blue);
  --ring: var(--accent-blue);
}
```

### Glassmorphism

Use `.glass` utility class:

```typescript
<div className="glass glass-strong p-4 rounded-xl">
  {/* Content with frosted glass effect */}
</div>
```

Variants:
- `.glass` — Subtle
- `.glass-strong` — More opaque
- `.glass-subtle` — Very subtle

## Component Patterns

### Feature Page Pattern

```typescript
// features/dns/pages/DnsPage.tsx
import { useState } from "react";
import { useToast } from "@/shared/hooks/useToast";
import { DnsLookupTool } from "../components/DnsLookupTool";
import { DnsResults } from "../components/DnsResults";

export function DnsPage() {
  const [results, setResults] = useState<DnsLookupResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleLookup = async (domain: string) => {
    setLoading(true);
    try {
      const response = await invoke<DnsLookupResponse>("dns_lookup", {
        request: { domain },
      });
      setResults(response);
    } catch (error) {
      addToast({
        id: Date.now().toString(),
        title: "Error",
        message: String(error),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">DNS Lookup</h1>
      <DnsLookupTool onLookup={handleLookup} loading={loading} />
      {results && <DnsResults results={results} />}
    </div>
  );
}
```

### Tool Component Pattern

```typescript
// features/dns/components/DnsLookupTool.tsx
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

interface DnsLookupToolProps {
  onLookup: (domain: string) => Promise<void>;
  loading: boolean;
}

export function DnsLookupTool({ onLookup, loading }: DnsLookupToolProps) {
  const [domain, setDomain] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;
    await onLookup(domain.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="glass p-6 rounded-lg space-y-4">
      <Input
        placeholder="example.com"
        value={domain}
        onChange={(e) => setDomain(e.target.value)}
        disabled={loading}
      />
      <Button type="submit" disabled={loading}>
        Lookup
      </Button>
    </form>
  );
}
```

### Hook Pattern

```typescript
// shared/hooks/useTheme.ts
import { useContext } from "react";
import { ThemeProviderContext } from "../components/providers/ThemeProvider";

export function useTheme() {
  const context = useContext(ThemeProviderContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
```

## Tauri Integration

### Invoking Commands

```typescript
import { invoke } from "@tauri-apps/api/core";

// Simple command
const metadata = await invoke<AppMetadata>("get_app_metadata");

// Command with parameters
const result = await invoke<DnsLookupResponse>("dns_lookup", {
  request: { domain: "example.com" },
});
```

### Error Handling

Backend errors serialize to `AppError`:

```typescript
try {
  const result = await invoke<DnsLookupResponse>("dns_lookup", {
    request,
  });
} catch (error: unknown) {
  const err = error as TauriError;
  console.error("Command failed:", err.message);
  
  addToast({
    id: Date.now().toString(),
    title: "Operation Failed",
    message: err.message,
    type: "error",
  });
}
```

## Keyboard Shortcuts & Command Palette

### Registering Shortcuts

```typescript
// features/dns/pages/DnsPage.tsx
import { useEffect } from "react";

export function DnsPage() {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setShowPalette(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // ...
}
```

## Animations

### Framer Motion

```typescript
import { motion } from "framer-motion";

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, y: -20 }}
  transition={{ duration: 0.3 }}
>
  Results
</motion.div>
```

### Predefined Animations

```typescript
import { animations } from "@/shared/lib/animations";

const fadeIn = animations.fadeIn;
const slideUp = animations.slideUp;
```

## Forbidden Patterns

❌ **DO NOT**:
- Use `localStorage` or `sessionStorage`
- Use `IndexedDB`
- Save data to files automatically
- Implement user accounts
- Add authentication
- Persist results without user consent
- Cache results beyond the session

```typescript
// ❌ WRONG
localStorage.setItem("results", JSON.stringify(data));

// ❌ WRONG
async function autoSave() {
  await saveToFile(results);
}

// ❌ WRONG
const [userAccount, setUserAccount] = useState<User>();
```

## Allowed Patterns

✅ **DO**:
- Use Zustand for ephemeral UI state
- Use TanStack Query for command result caching
- Use React Context for theme/global UI state
- Use component state for form data
- Invoke Tauri commands for operations
- Show loading states and error messages
- Allow manual export (user controls)

```typescript
// ✅ CORRECT
export const useUiStore = create((set) => ({
  toasts: [],
  addToast: (toast) => set((state) => ({ /* ... */ })),
}));

// ✅ CORRECT
const { data } = useQuery({
  queryKey: ["dns", domain],
  queryFn: () => invoke("dns_lookup", { domain }),
});

// ✅ CORRECT
function exportAsJSON() {
  const json = JSON.stringify(results);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "results.json";
  a.click();
}
```

## Testing

### Component Testing

```typescript
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DnsPage } from "./DnsPage";

describe("DnsPage", () => {
  it("should display results after lookup", async () => {
    render(<DnsPage />);
    const input = screen.getByPlaceholderText("example.com");
    await userEvent.type(input, "example.com");
    await userEvent.click(screen.getByText("Lookup"));
    
    await screen.findByText("Results");
  });

  it("should clear results on unmount", () => {
    const { unmount } = render(<DnsPage />);
    unmount();
    
    // Results should be gone (no localStorage)
  });
});
```

## Performance Tips

- ✅ Use `React.memo` for expensive components
- ✅ Use `useCallback` for stable function references
- ✅ Use `useMemo` for expensive calculations
- ✅ Lazy-load feature pages with React Router
- ✅ Cache Tauri results with TanStack Query
- ✅ Use `loading` and `isLoading` states
- ✅ Virtualize long lists with react-window (if needed)

## Accessibility

- ✅ Use semantic HTML (`<button>`, `<form>`, etc.)
- ✅ Include `aria-label` for icon buttons
- ✅ Use `aria-live` regions for dynamic content
- ✅ Support keyboard navigation
- ✅ Test with screen readers
- ✅ Use sufficient color contrast
- ✅ Include loading indicators

## Example: Complete Tool

See [DEVELOPMENT.md](../DEVELOPMENT.md#example-building-a-dns-tool) for a complete example of building a DNS lookup tool.

