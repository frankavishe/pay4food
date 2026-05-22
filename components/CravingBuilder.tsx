"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { restrictToWindowEdges } from "@dnd-kit/modifiers";
import { useFormState, useFormStatus } from "react-dom";
import { checkoutOrder, CheckoutState } from "@/app/actions/checkout";
import type { BaseItem, Ingredient } from "@/lib/menu";

type CravingBuilderProps = {
  baseItem: BaseItem;
  ingredients: Ingredient[];
};

const initialCheckoutState: CheckoutState = {
  ok: true,
  message: ""
};

function DraggableIngredient({ ingredient, disabled }: { ingredient: Ingredient; disabled: boolean }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: ingredient.id,
    disabled
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`
      }
    : undefined;

  return (
    <button
      ref={setNodeRef}
      type="button"
      style={style}
      className="group grid min-h-[104px] touch-none rounded-lg border border-black/10 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-45"
      disabled={disabled}
      {...listeners}
      {...attributes}
    >
      <span className="flex items-start justify-between gap-3">
        <span
          className="h-10 w-10 shrink-0 rounded-md border border-black/10"
          style={{ background: ingredient.color }}
        />
        <span className="rounded bg-cream px-2 py-1 text-xs font-black text-charcoal">
          +KES {ingredient.price}
        </span>
      </span>
      <span className="mt-3 text-sm font-black leading-tight text-charcoal">{ingredient.name}</span>
      <span className="mt-1 text-xs font-semibold text-black/50">
        {isDragging ? "Drop on plate" : "Drag to plate"}
      </span>
    </button>
  );
}

function Plate({
  baseItem,
  selectedIngredients,
  onRemove
}: {
  baseItem: BaseItem;
  selectedIngredients: Ingredient[];
  onRemove: (ingredientId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "plate" });

  return (
    <section className="rounded-lg border border-black/10 bg-white/88 p-4 shadow-panel backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-charcoal">Plate builder</h2>
          <p className="text-sm font-semibold text-black/55">{baseItem.name}</p>
        </div>
        <span className="rounded-md bg-maize/80 px-3 py-2 text-sm font-black text-charcoal">
          KES {baseItem.price}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={`plate-surface relative mt-5 aspect-square min-h-[300px] overflow-hidden rounded-lg border-2 border-dashed transition ${
          isOver ? "border-basil bg-basil/10" : "border-black/15"
        }`}
      >
        <div className="absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D98B38]" />
        <div className="absolute left-1/2 top-1/2 h-[67%] w-[67%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F1C765]" />
        <div className="absolute left-1/2 top-1/2 h-[55%] w-[55%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D6473E]" />

        {selectedIngredients.map((ingredient, index) => (
          <img
            key={ingredient.id}
            src={ingredient.layerAssetUrl}
            alt=""
            className="absolute left-1/2 top-1/2 h-[68%] w-[68%] -translate-x-1/2 -translate-y-1/2 object-contain"
            style={{ rotate: `${index * 11}deg`, zIndex: 10 + index }}
          />
        ))}

        {selectedIngredients.length === 0 ? (
          <p className="absolute inset-x-8 top-1/2 z-20 -translate-y-1/2 rounded-md bg-white/90 px-4 py-3 text-center text-sm font-bold text-black/60">
            Drop ingredients here
          </p>
        ) : null}
      </div>

      <div className="mt-4 grid gap-2">
        {selectedIngredients.length === 0 ? (
          <p className="rounded-md bg-cream px-3 py-3 text-sm font-semibold text-black/55">
            Your selected ingredients will appear here.
          </p>
        ) : (
          selectedIngredients.map((ingredient) => (
            <div
              key={ingredient.id}
              className="flex items-center justify-between gap-3 rounded-md bg-cream px-3 py-2"
            >
              <span className="text-sm font-bold text-charcoal">{ingredient.name}</span>
              <button
                type="button"
                className="rounded bg-white px-3 py-2 text-xs font-black text-tomato ring-1 ring-black/10"
                onClick={() => onRemove(ingredient.id)}
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function CheckoutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className="w-full rounded-md bg-basil px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-[#256745] disabled:cursor-wait disabled:opacity-70"
      disabled={pending}
    >
      {pending ? "Sending STK Push..." : "Pay with M-Pesa"}
    </button>
  );
}

export function CravingBuilder({ baseItem, ingredients }: CravingBuilderProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [phone, setPhone] = useState("");
  const [checkoutState, checkoutAction] = useFormState(checkoutOrder, initialCheckoutState);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor));

  const selectedIngredients = useMemo(
    () => selectedIds.map((id) => ingredients.find((ingredient) => ingredient.id === id)).filter(Boolean) as Ingredient[],
    [ingredients, selectedIds]
  );
  const total = useMemo(
    () => selectedIngredients.reduce((sum, ingredient) => sum + ingredient.price, baseItem.price),
    [baseItem.price, selectedIngredients]
  );

  useEffect(() => {
    const stored = window.localStorage.getItem("cravingbuilder:selected");

    if (stored) {
      const parsed = JSON.parse(stored) as string[];
      setSelectedIds(parsed.filter((id) => ingredients.some((ingredient) => ingredient.id === id)));
    }

    setIsHydrated(true);
  }, [ingredients]);

  useEffect(() => {
    if (isHydrated) {
      window.localStorage.setItem("cravingbuilder:selected", JSON.stringify(selectedIds));
    }
  }, [isHydrated, selectedIds]);

  useEffect(() => {
    if (!isPaying) {
      return;
    }

    setSecondsLeft(60);
    const interval = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isPaying]);

  function handleDragEnd(event: DragEndEvent) {
    const ingredientId = String(event.active.id);

    if (event.over?.id === "plate") {
      setSelectedIds((current) => (current.includes(ingredientId) ? current : [...current, ingredientId]));
    }
  }

  function removeIngredient(ingredientId: string) {
    setSelectedIds((current) => current.filter((id) => id !== ingredientId));
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 py-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.18em] text-tomato">CravingBuilder</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-black leading-none text-charcoal sm:text-6xl">
            Build the food you want. Pay from your phone.
          </h1>
        </div>
        <div className="rounded-lg border border-black/10 bg-white/80 px-4 py-3 text-right shadow-sm">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-black/45">Live total</p>
          <p className="text-3xl font-black text-charcoal">KES {total.toLocaleString()}</p>
        </div>
      </header>

      <DndContext sensors={sensors} modifiers={[restrictToWindowEdges]} onDragEnd={handleDragEnd}>
        <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr_0.85fr]">
          <section className="rounded-lg border border-black/10 bg-white/88 p-4 shadow-panel backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-charcoal">Pantry</h2>
                <p className="text-sm font-semibold text-black/55">Drag items onto the plate.</p>
              </div>
              <span className="rounded-md bg-cream px-3 py-2 text-xs font-black text-black/55">
                {ingredients.length} items
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {ingredients.map((ingredient) => (
                <DraggableIngredient
                  key={ingredient.id}
                  ingredient={ingredient}
                  disabled={selectedIds.includes(ingredient.id)}
                />
              ))}
            </div>
          </section>

          <Plate baseItem={baseItem} selectedIngredients={selectedIngredients} onRemove={removeIngredient} />

          <aside className="rounded-lg border border-black/10 bg-white/90 p-4 shadow-panel">
            <h2 className="text-lg font-black text-charcoal">Checkout</h2>
            <div className="mt-5 space-y-3">
              <div className="flex justify-between rounded-md bg-cream px-3 py-2 text-sm">
                <span className="font-bold text-black/60">Base</span>
                <span className="font-black">KES {baseItem.price}</span>
              </div>
              {selectedIngredients.map((ingredient) => (
                <div key={ingredient.id} className="flex justify-between rounded-md bg-cream px-3 py-2 text-sm">
                  <span className="font-bold text-black/60">{ingredient.name}</span>
                  <span className="font-black">KES {ingredient.price}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-black/10 pt-4 text-lg">
                <span className="font-black">Verified total</span>
                <span className="font-black">KES {total.toLocaleString()}</span>
              </div>
            </div>

            <form
              action={checkoutAction}
              className="mt-5 space-y-3"
              onSubmit={() => {
                setIsPaying(true);
              }}
            >
              <input type="hidden" name="ingredientIds" value={selectedIds.join(",")} />
              <label className="grid gap-2 text-sm font-black text-charcoal">
                M-Pesa phone number
                <input
                  name="phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="2547XXXXXXXX"
                  className="rounded-md border border-black/15 bg-white px-3 py-3 text-base font-bold outline-none ring-basil/25 transition focus:ring-4"
                />
              </label>
              {!checkoutState.ok ? (
                <p className="rounded-md bg-tomato/10 px-3 py-2 text-sm font-bold text-tomato">
                  {checkoutState.message}
                </p>
              ) : null}
              <CheckoutButton />
            </form>
          </aside>
        </div>
      </DndContext>

      {isPaying ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-charcoal/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-lg bg-white p-6 text-center shadow-panel">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-basil text-2xl font-black text-white">
              {secondsLeft}
            </div>
            <h2 className="mt-5 text-2xl font-black text-charcoal">Confirm on your phone</h2>
            <p className="mt-2 text-sm font-semibold text-black/60">
              Enter your M-Pesa PIN when the secure Lipa na M-Pesa prompt appears.
            </p>
          </div>
        </div>
      ) : null}
    </main>
  );
}
