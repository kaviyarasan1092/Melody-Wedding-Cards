export type Card = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  images: string[];
  /** Religion slug from RELIGIONS, or null when the design suits any faith. */
  religion: string | null;
  /** Function (occasion) slug from FUNCTIONS. */
  occasion: string | null;
  is_featured: boolean;
  created_at: string;
};

/** Card count for one browse tile (a religion, function or price range). */
export type BrowseTile = {
  slug: string;
  count: number;
};

export type BrowseSummary = {
  religion: BrowseTile[];
  function: BrowseTile[];
  price: BrowseTile[];
};

export type CartItem = {
  cardId: string;
  title: string;
  price: number;
  image: string | null;
  quantity: number;
};
