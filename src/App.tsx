import { FormEvent, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Doc } from "../convex/_generated/dataModel";

export default function App() {
  const items = useQuery(api.items.list);

  const totalUnits = items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  const lowStock = items?.filter((i) => i.quantity <= i.lowStockThreshold) ?? [];

  return (
    <div className="min-h-screen bg-base-200">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
        <header className="flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold">📦 Stocked</h1>
            <p className="text-base-content/60">
              A real-time inventory demo — Vite · TypeScript · Convex · Tailwind ·
              daisyUI
            </p>
          </div>
          <div className="stats bg-base-100 shadow">
            <div className="stat py-2">
              <div className="stat-title text-xs">Items</div>
              <div className="stat-value text-2xl">{items?.length ?? "—"}</div>
            </div>
            <div className="stat py-2">
              <div className="stat-title text-xs">Total units</div>
              <div className="stat-value text-2xl">{totalUnits}</div>
            </div>
          </div>
        </header>

        {lowStock.length > 0 && (
          <div role="alert" className="alert alert-warning">
            <span>
              {lowStock.length} item{lowStock.length > 1 ? "s" : ""} at or below
              the low-stock threshold.
            </span>
          </div>
        )}

        <AddItemForm />

        <div className="flex flex-col gap-3">
          {items === undefined ? (
            <div className="flex justify-center py-10">
              <span className="loading loading-spinner loading-lg" />
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-box border border-dashed border-base-300 bg-base-100 py-10 text-center text-base-content/60">
              Nothing in stock yet. Add your first item above.
            </div>
          ) : (
            items.map((item) => <ItemRow key={item._id} item={item} />)
          )}
        </div>
      </div>
    </div>
  );
}

function AddItemForm() {
  const add = useMutation(api.items.add);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("units");
  const [threshold, setThreshold] = useState("5");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || pending) return;
    setPending(true);
    try {
      await add({
        name,
        quantity: Number(quantity) || 0,
        unit,
        lowStockThreshold: Number(threshold) || 0,
      });
      setName("");
      setQuantity("1");
      setUnit("units");
      setThreshold("5");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-3 rounded-box bg-base-100 p-4 shadow sm:grid-cols-[1fr_6rem_7rem_7rem_auto]"
    >
      <input
        className="input input-bordered w-full"
        placeholder="Item name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="input input-bordered w-full"
        type="number"
        min="0"
        aria-label="Quantity"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
      />
      <input
        className="input input-bordered w-full"
        aria-label="Unit"
        placeholder="units"
        value={unit}
        onChange={(e) => setUnit(e.target.value)}
      />
      <input
        className="input input-bordered w-full"
        type="number"
        min="0"
        aria-label="Low-stock threshold"
        title="Low-stock threshold"
        value={threshold}
        onChange={(e) => setThreshold(e.target.value)}
      />
      <button className="btn btn-primary" disabled={pending}>
        {pending ? <span className="loading loading-spinner loading-sm" /> : "Add"}
      </button>
    </form>
  );
}

function ItemRow({ item }: { item: Doc<"items"> }) {
  const adjust = useMutation(api.items.adjustQuantity);
  const remove = useMutation(api.items.remove);
  const low = item.quantity <= item.lowStockThreshold;

  return (
    <div className="flex items-center gap-4 rounded-box bg-base-100 p-4 shadow">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold">{item.name}</span>
          {low && <span className="badge badge-warning badge-sm">low</span>}
        </div>
        <div className="text-sm text-base-content/60">
          {item.quantity} {item.unit} · alert at {item.lowStockThreshold}
        </div>
      </div>

      <div className="join">
        <button
          className="btn join-item btn-sm"
          onClick={() => void adjust({ id: item._id, delta: -1 })}
        >
          −
        </button>
        <span className="btn join-item btn-sm pointer-events-none min-w-12 font-mono">
          {item.quantity}
        </span>
        <button
          className="btn join-item btn-sm"
          onClick={() => void adjust({ id: item._id, delta: 1 })}
        >
          +
        </button>
      </div>

      <button
        className="btn btn-ghost btn-sm text-error"
        onClick={() => void remove({ id: item._id })}
        aria-label={`Remove ${item.name}`}
      >
        ✕
      </button>
    </div>
  );
}
