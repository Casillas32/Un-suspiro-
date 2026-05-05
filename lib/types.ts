export type Season =
  | "navidad"
  | "halloween"
  | "bisuteria"
  | "aceites_esenciales"
  | "dia_de_muertos"
  | "san_valentin"
  | "otros";

export type Product = {
  id: string;
  name: string;
  description: string;
  season: Season;
  price: number;
  stock: number;
  image_url: string | null;
  active: boolean;
};

export type CartItem = {
  productId: string;
  quantity: number;
};
