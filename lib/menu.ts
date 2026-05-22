export type BaseItem = {
  id: string;
  name: string;
  price: number;
};

export type Ingredient = {
  id: string;
  name: string;
  price: number;
  layerAssetUrl: string;
  color: string;
  accent: string;
};

export const BASE_ITEM: BaseItem = {
  id: "pizza-margherita",
  name: "Stone-fired pizza base",
  price: 650,
};

export const INGREDIENTS: Ingredient[] = [
  {
    id: "mozzarella",
    name: "Mozzarella Cheese",
    price: 120,
    layerAssetUrl: "/layers/mozzarella.svg",
    color: "#FFF1B8",
    accent: "#E8B449",
  },
  {
    id: "mushrooms",
    name: "Sauteed Mushrooms",
    price: 95,
    layerAssetUrl: "/layers/mushrooms.svg",
    color: "#D8B896",
    accent: "#8F684B",
  },
  {
    id: "pepperoni",
    name: "Pepperoni",
    price: 160,
    layerAssetUrl: "/layers/pepperoni.svg",
    color: "#D7473D",
    accent: "#8F1F1A",
  },
  {
    id: "sweet-corn",
    name: "Sweet Corn",
    price: 70,
    layerAssetUrl: "/layers/corn.svg",
    color: "#F5C744",
    accent: "#B78308",
  },
  {
    id: "basil",
    name: "Fresh Basil",
    price: 55,
    layerAssetUrl: "/layers/basil.svg",
    color: "#2F7D55",
    accent: "#15452E",
  },
  {
    id: "olives",
    name: "Black Olives",
    price: 85,
    layerAssetUrl: "/layers/olives.svg",
    color: "#262626",
    accent: "#050505",
  },
];
