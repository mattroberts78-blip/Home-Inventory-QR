type InventorySearchProps = {
  defaultValue?: string;
  compact?: boolean;
};

export function InventorySearch({ defaultValue = "", compact = false }: InventorySearchProps) {
  return (
    <form action="/search" method="get" className={compact ? "search-form compact-search" : "search-form"} role="search">
      <label className="sr-only" htmlFor={compact ? "inventory-search-compact" : "inventory-search"}>
        Search inventory
      </label>
      <input
        id={compact ? "inventory-search-compact" : "inventory-search"}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search items, tags, bins…"
        maxLength={100}
      />
      <button type="submit">Search</button>
    </form>
  );
}
