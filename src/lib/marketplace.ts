// Sample marketplace data. Shaped like future database rows so these helpers
// can later be swapped for real queries without changing the pages.
import broilers from "@/assets/broilers.jpg";
import layers from "@/assets/layers.jpg";
import eggs from "@/assets/eggs.jpg";
import turkey from "@/assets/turkey.jpg";
import cockerels from "@/assets/cockerels.jpg";
import chicks from "@/assets/chicks.jpg";
import farmHero from "@/assets/farm-hero.jpg";

export const CATEGORIES = [
  { slug: "broilers", label: "Broilers", image: broilers },
  { slug: "layers", label: "Layers", image: layers },
  { slug: "eggs", label: "Eggs", image: eggs },
  { slug: "turkey", label: "Turkey", image: turkey },
  { slug: "cockerels", label: "Cockerels", image: cockerels },
  { slug: "chicks", label: "Chicks", image: chicks },
] as const;
export type Category = (typeof CATEGORIES)[number]["slug"];
export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug) as [Category, ...Category[]];

export const LOCATIONS = [
  "Ilorin, Kwara",
  "Ilorin South, Kwara",
  "Ilorin West, Kwara",
  "Tanke, Ilorin",
  "Fate, Ilorin",
  "GRA, Ilorin",
  "Lagos",
  "Ibadan, Oyo",
  "Abuja, FCT",
] as const;
export const DEFAULT_LOCATION = "Ilorin, Kwara";

// Cities the location selector can switch between. Farms and listings are
// grouped by city so "near you" sections re-sort when the shopper moves.
export type City = "Ilorin" | "Lagos" | "Ibadan" | "Abuja";
export const CITIES: City[] = ["Ilorin", "Lagos", "Ibadan", "Abuja"];
export const shortCity = (location: string): City =>
  CITIES.find((c) => location.includes(c)) ?? "Ilorin";

// Road distances between cities (km). Each farm's distance within its own
// city comes from LOCAL_KM (falling back to the farm's own distanceKm).
const CITY_KM: Partial<Record<City, Partial<Record<City, number>>>> = {
  Ilorin: { Ibadan: 158, Lagos: 305, Abuja: 492 },
  Ibadan: { Lagos: 145, Abuja: 540 },
  Lagos: { Abuja: 660 },
};

const LOCAL_KM: Record<string, number> = {
  greenfield: 2.4,
  "golden-feathers": 3.1,
  freshnest: 4.0,
  harmony: 6.8,
  sunrise: 5.2,
  "royal-hen": 7.5,
  oasis: 28,
  "new-dawn": 38,
};

export function farmDistanceFrom(farm: Farm, location: string): number {
  const from = shortCity(location);
  const to = shortCity(farm.location);
  if (from === to) return LOCAL_KM[farm.id] ?? farm.distanceKm;
  return CITY_KM[from]?.[to] ?? CITY_KM[to]?.[from] ?? farm.distanceKm;
}

// Categories shoppers look for most in each city. The homepage shows these
// for the selected location.
export const POPULAR_CATEGORIES: Record<City, readonly Category[]> = {
  Ilorin: ["broilers", "eggs", "turkey", "layers", "chicks"],
  Lagos: ["broilers", "cockerels", "eggs", "turkey"],
  Ibadan: ["broilers", "eggs", "layers", "chicks"],
  Abuja: ["eggs", "broilers", "turkey", "layers"],
};
export const popularCategories = (location: string): readonly Category[] =>
  POPULAR_CATEGORIES[shortCity(location)] ?? POPULAR_CATEGORIES.Ilorin;

export type Availability = "available" | "limited" | "preorder";
export const AVAILABILITY_LABEL: Record<Availability, string> = {
  available: "In stock",
  limited: "Limited stock",
  preorder: "Pre-order",
};

export type Review = { author: string; rating: number; text: string; date: string };

export type Farm = {
  id: string;
  name: string;
  verified: boolean;
  location: string;
  distanceKm: number;
  rating: number;
  completedOrders: number;
  since: number;
  image: string;
  about: string;
  pickup: string;
  delivery: string;
  phone: string;
  reviews: Review[];
};

export type Listing = {
  id: string;
  farmId: string;
  category: Category;
  name: string;
  price: number;
  unit: string;
  quantity: number;
  quantityUnit: string;
  minOrder: string;
  availability: Availability;
  listedDaysAgo: number;
  pickup: boolean;
  delivery: boolean;
  description: string;
};

export const FARMS: Farm[] = [
  {
    id: "greenfield",
    name: "GreenField Poultry Farm",
    verified: true,
    location: "Tanke, Ilorin",
    distanceKm: 2.4,
    rating: 4.8,
    completedOrders: 312,
    since: 2016,
    image: broilers,
    about: "Family-run broiler and egg farm on the Tanke–Oke Odo road. Birds are raised on deep litter with clean water and vaccinations recorded for every batch.",
    pickup: "Farm gate pickup, Mon–Sat, 7am–5pm.",
    delivery: "Delivery within Ilorin for orders of 20 birds or 10 crates and above. Fee depends on distance.",
    phone: "+234 803 412 7790",
    reviews: [
      { author: "Aisha B.", rating: 5, text: "Birds were big and healthy. Picked up 40 for my daughter's wedding.", date: "2 weeks ago" },
      { author: "Tunde O.", rating: 5, text: "Consistent egg supply for my shop. Always on time.", date: "1 month ago" },
      { author: "Mama Ronke Kitchen", rating: 4, text: "Good prices. Delivery was a little late once.", date: "2 months ago" },
    ],
  },
  {
    id: "golden-feathers",
    name: "Golden Feathers Farm",
    verified: true,
    location: "Fate, Ilorin",
    distanceKm: 3.1,
    rating: 4.7,
    completedOrders: 208,
    since: 2018,
    image: layers,
    about: "Layer farm with about 4,000 birds in production. We sell fresh eggs daily and point-of-lay pullets on request.",
    pickup: "Pickup at Fate Road, daily 8am–6pm.",
    delivery: "Free delivery in Fate and GRA for 15 crates and above.",
    phone: "+234 806 220 1843",
    reviews: [
      { author: "Kunle A.", rating: 5, text: "Eggs are always fresh and well packed.", date: "1 week ago" },
      { author: "Blessing E.", rating: 4, text: "Good layers, a few were smaller than expected.", date: "3 weeks ago" },
    ],
  },
  {
    id: "freshnest",
    name: "FreshNest Poultry",
    verified: true,
    location: "GRA, Ilorin",
    distanceKm: 4.0,
    rating: 4.6,
    completedOrders: 154,
    since: 2019,
    image: eggs,
    about: "Egg-focused farm supplying bakeries, hotels and households around GRA and the city centre.",
    pickup: "Pickup from our GRA depot, Mon–Fri.",
    delivery: "Same-day delivery across Ilorin for orders placed before 11am.",
    phone: "+234 809 551 0026",
    reviews: [
      { author: "Sweet Crust Bakery", rating: 5, text: "Our weekly egg supplier for a year now.", date: "5 days ago" },
      { author: "Ibrahim S.", rating: 4, text: "Reliable, prices are fair.", date: "1 month ago" },
    ],
  },
  {
    id: "harmony",
    name: "Harmony Farms",
    verified: false,
    location: "Ilorin South, Kwara",
    distanceKm: 6.8,
    rating: 4.4,
    completedOrders: 71,
    since: 2021,
    image: turkey,
    about: "Mixed poultry farm raising turkeys, cockerels and broilers. Popular for festive season orders.",
    pickup: "Pickup by appointment. Call before coming.",
    delivery: "Delivery within Ilorin South and Ilorin West.",
    phone: "+234 816 903 4471",
    reviews: [
      { author: "Femi A.", rating: 4, text: "Big turkeys, good for Christmas.", date: "2 months ago" },
    ],
  },
  {
    id: "sunrise",
    name: "Sunrise Poultry",
    verified: true,
    location: "Ilorin West, Kwara",
    distanceKm: 5.2,
    rating: 4.9,
    completedOrders: 402,
    since: 2014,
    image: chicks,
    about: "Hatchery and brooding farm. We supply day-old and brooded chicks to farmers across Kwara.",
    pickup: "Pickup at the hatchery, early mornings only (6am–10am).",
    delivery: "We deliver chicks in ventilated boxes across Kwara for 200 chicks and above.",
    phone: "+234 802 774 3309",
    reviews: [
      { author: "Oyelade Farms", rating: 5, text: "Very low mortality on the last batch of broiler chicks.", date: "1 week ago" },
      { author: "Musa K.", rating: 5, text: "Always vaccinated and healthy.", date: "1 month ago" },
    ],
  },
  {
    id: "royal-hen",
    name: "Royal Hen Farms",
    verified: true,
    location: "Ibadan, Oyo",
    distanceKm: 158,
    rating: 4.7,
    completedOrders: 529,
    since: 2012,
    image: layers,
    about: "Large layer and broiler operation on the Ibadan–Oyo road. Bulk supply for traders and caterers.",
    pickup: "Pickup at Akinyele, Mon–Sat.",
    delivery: "Bulk delivery to Ibadan, Ilorin and Lagos with our own trucks.",
    phone: "+234 805 318 6620",
    reviews: [
      { author: "Chioma N.", rating: 5, text: "Great for bulk. Truck delivered 300 birds safely.", date: "3 weeks ago" },
    ],
  },
  {
    id: "oasis",
    name: "Oasis Poultry Farm",
    verified: false,
    location: "Lagos",
    distanceKm: 305,
    rating: 4.3,
    completedOrders: 88,
    since: 2020,
    image: cockerels,
    about: "Epe-based farm raising broilers and cockerels for Lagos restaurants and households.",
    pickup: "Pickup in Epe, weekends only.",
    delivery: "Delivery across Lagos Island and Lekki.",
    phone: "+234 813 640 2275",
    reviews: [
      { author: "Seyi F.", rating: 4, text: "Nice cockerels, fair price.", date: "1 month ago" },
    ],
  },
  {
    id: "new-dawn",
    name: "New Dawn Farms",
    verified: true,
    location: "Abuja, FCT",
    distanceKm: 492,
    rating: 4.6,
    completedOrders: 196,
    since: 2017,
    image: farmHero,
    about: "Kuje-based farm producing eggs, broilers and turkeys for households and events in Abuja.",
    pickup: "Pickup in Kuje, Mon–Sat.",
    delivery: "Delivery across Abuja municipal area.",
    phone: "+234 807 129 5584",
    reviews: [
      { author: "Hauwa M.", rating: 5, text: "Eggs are fresh and prices are steady.", date: "2 weeks ago" },
    ],
  },
];

const L = (
  id: string, farmId: string, category: Category, name: string, price: number, unit: string,
  quantity: number, quantityUnit: string, minOrder: string, availability: Availability,
  listedDaysAgo: number, pickup: boolean, delivery: boolean, description: string,
): Listing => ({ id, farmId, category, name, price, unit, quantity, quantityUnit, minOrder, availability, listedDaysAgo, pickup, delivery, description });

export const LISTINGS: Listing[] = [
  L("pl-101", "greenfield", "broilers", "Broiler Chickens", 8500, "bird", 120, "birds", "10 birds", "available", 1, true, true, "Live broilers at 6–7 weeks, averaging 2.3–2.6 kg. Raised on deep litter, fully vaccinated. Can be dressed on request for ₦500 extra per bird."),
  L("pl-102", "greenfield", "eggs", "Fresh Eggs (Large)", 4200, "crate", 60, "crates", "2 crates", "available", 0, true, true, "Large brown eggs, 30 per crate, collected daily. Ideal for households, bakeries and shops."),
  L("pl-103", "golden-feathers", "eggs", "Fresh Eggs (Medium)", 3800, "crate", 150, "crates", "5 crates", "available", 0, true, true, "Medium-size eggs from our layer houses, collected every morning and packed in clean trays."),
  L("pl-104", "golden-feathers", "layers", "Point-of-Lay Pullets", 6500, "bird", 200, "birds", "20 birds", "limited", 3, true, false, "Isa Brown pullets at 17–18 weeks, about to start laying. Vaccination records provided."),
  L("pl-105", "golden-feathers", "layers", "Spent Layers", 4500, "bird", 80, "birds", "5 birds", "available", 2, true, true, "Mature hens at the end of lay. Firm meat, good for pepper soup and stews."),
  L("pl-106", "freshnest", "eggs", "Jumbo Eggs", 4600, "crate", 40, "crates", "1 crate", "limited", 1, true, true, "Extra-large eggs, 30 per crate. Limited supply each week."),
  L("pl-107", "freshnest", "eggs", "Small Eggs (Pullet Eggs)", 3200, "crate", 90, "crates", "3 crates", "available", 4, true, true, "Smaller eggs from young layers. Good value for caterers and food vendors."),
  L("pl-108", "harmony", "turkey", "Live Turkeys", 45000, "bird", 18, "birds", "1 bird", "limited", 5, true, true, "Mature turkeys weighing 8–12 kg. Good for festive meals and events."),
  L("pl-109", "harmony", "cockerels", "Local Cockerels", 7000, "bird", 45, "birds", "2 birds", "available", 2, true, true, "Free-range cockerels at 5–6 months. Strong flavour, ideal for traditional dishes."),
  L("pl-110", "harmony", "broilers", "Broilers (Medium)", 7200, "bird", 60, "birds", "5 birds", "available", 6, true, true, "Broilers at 5–6 weeks, around 1.8–2 kg each."),
  L("pl-111", "sunrise", "chicks", "Day-Old Broiler Chicks", 850, "chick", 1500, "chicks", "50 chicks", "available", 1, true, true, "Healthy day-old broiler chicks (Arbor Acres). Vaccinated against Marek's at the hatchery."),
  L("pl-112", "sunrise", "chicks", "Day-Old Layer Chicks", 950, "chick", 800, "chicks", "50 chicks", "preorder", 2, true, true, "Isa Brown layer chicks. Next hatch available within 7 days of order."),
  L("pl-113", "sunrise", "chicks", "Brooded Chicks (2 weeks)", 1600, "chick", 400, "chicks", "25 chicks", "available", 3, true, true, "Two-week brooded broiler chicks, past the most delicate stage."),
  L("pl-114", "royal-hen", "broilers", "Broilers (Bulk)", 7800, "bird", 600, "birds", "50 birds", "available", 2, true, true, "Bulk broilers for traders and caterers, 2.2 kg average. Truck delivery available."),
  L("pl-115", "royal-hen", "eggs", "Eggs (Bulk Supply)", 3700, "crate", 500, "crates", "20 crates", "available", 1, true, true, "Bulk egg supply for traders and supermarkets. Weekly contracts available."),
  L("pl-116", "royal-hen", "layers", "Point-of-Lay Pullets", 6200, "bird", 350, "birds", "50 birds", "available", 5, true, true, "Point-of-lay pullets, 18 weeks, vaccinated and dewormed."),
  L("pl-117", "oasis", "broilers", "Broiler Chickens", 9000, "bird", 90, "birds", "5 birds", "available", 3, true, true, "Live broilers, 2.5 kg average. Dressing and packaging available."),
  L("pl-118", "oasis", "cockerels", "Cockerels", 8000, "bird", 30, "birds", "2 birds", "limited", 7, true, true, "Mature cockerels raised semi free-range."),
  L("pl-119", "new-dawn", "turkey", "Turkeys (Festive)", 52000, "bird", 25, "birds", "1 bird", "preorder", 4, true, true, "Large turkeys for festive orders. Reserve now for delivery in two weeks."),
  L("pl-120", "new-dawn", "eggs", "Fresh Eggs", 4000, "crate", 120, "crates", "2 crates", "available", 1, true, true, "Fresh medium–large eggs collected daily."),
  L("pl-121", "greenfield", "cockerels", "Cockerels (Young)", 5500, "bird", 50, "birds", "5 birds", "available", 8, true, true, "Young cockerels at 3 months. Good for rearing on or table use."),
  L("pl-122", "new-dawn", "broilers", "Dressed Broilers", 9500, "bird", 70, "birds", "5 birds", "available", 2, true, true, "Cleaned and dressed broilers, chilled and packed. 2 kg average dressed weight."),
];

export const formatNaira = (n: number) => "₦" + n.toLocaleString("en-NG");

export const getFarm = (id: string) => FARMS.find((f) => f.id === id);
export const getListing = (id: string) => LISTINGS.find((l) => l.id === id);
export const farmListings = (farmId: string) => LISTINGS.filter((l) => l.farmId === farmId);
export const categoryImage = (c: Category) => CATEGORIES.find((x) => x.slug === c)!.image;
export const categoryLabel = (c: Category) => CATEGORIES.find((x) => x.slug === c)!.label;

export type ListingWithFarm = Listing & { farm: Farm };
export const withFarm = (l: Listing): ListingWithFarm => ({ ...l, farm: getFarm(l.farmId)! });

export type MarketQuery = {
  q?: string;
  category?: Category;
  maxPrice?: number;
  availability?: Availability;
  maxDistance?: number;
  verified?: boolean;
  near?: string;
  sort?: "nearest" | "price" | "recent";
};

export function searchListings(query: MarketQuery): ListingWithFarm[] {
  const q = query.q?.trim().toLowerCase();
  let rows = LISTINGS.map((l) => {
    const farm = getFarm(l.farmId)!;
    return {
      ...l,
      farm: query.near ? { ...farm, distanceKm: farmDistanceFrom(farm, query.near) } : farm,
    };
  }).filter((l) => {
    if (query.category && l.category !== query.category) return false;
    if (q) {
      const hay = `${l.name} ${l.category} ${categoryLabel(l.category)} ${l.farm.name} ${l.farm.location}`.toLowerCase();
      // match "broilers" to "broiler" etc.
      const terms = q.split(/\s+/).map((t) => t.replace(/s$/, ""));
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    if (query.maxPrice && l.price > query.maxPrice) return false;
    if (query.availability && l.availability !== query.availability) return false;
    if (query.maxDistance && l.farm.distanceKm > query.maxDistance) return false;
    if (query.verified && !l.farm.verified) return false;
    return true;
  });
  const sort = query.sort ?? "nearest";
  rows = [...rows].sort((a, b) =>
    sort === "price" ? a.price - b.price : sort === "recent" ? a.listedDaysAgo - b.listedDaysAgo : a.farm.distanceKm - b.farm.distanceKm,
  );
  return rows;
}

export const formatDistance = (km: number) => (km < 10 ? `${km.toFixed(1)} km away` : `${Math.round(km)} km away`);
export const listedLabel = (d: number) => (d === 0 ? "Listed today" : d === 1 ? "Listed yesterday" : `Listed ${d} days ago`);

// "Near you" helpers for the shopper's selected location.
export function nearbyFarms(location: string, limit = 3): Farm[] {
  return FARMS.map((f) => ({ ...f, distanceKm: farmDistanceFrom(f, location) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function nearbyListings(location: string, limit = 8): ListingWithFarm[] {
  return searchListings({ sort: "nearest", near: location }).slice(0, limit);
}
