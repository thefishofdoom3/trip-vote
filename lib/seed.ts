import type { Activity, BestTime, Category, City } from "./types";

/*
  Researched starter ideas (Nov 2026). Durations and prices are rough estimates
  to help planning — check opening hours / prices before you go.
  `q` is a Wikimedia Commons search used to auto-load a photo; anyone can
  replace it with their own photo URL in the app.
*/

type S = [
  id: string,
  title: string,
  category: Category,
  durationMin: number,
  bestTime: BestTime[],
  description: string,
  q: string,
  extra?: { price?: string; location?: string; tip?: string }
];

const DALAT: S[] = [
  // --- At / around Terracotta (Tuyền Lâm Lake) ---
  ["dl-tennis", "Tennis at Terracotta", "resort", 90, ["morning", "afternoon"], "The resort has its own outdoor tennis court — book a slot at reception and play in the cool highland air.", "tennis court outdoor", { location: "Terracotta Hotel & Resort, Tuyền Lâm Lake", tip: "Mornings are crisp (~15°C) — bring a light jacket for warm-up." }],
  ["dl-resort-pool", "Indoor heated pool + sauna", "resort", 90, ["afternoon", "evening"], "Lazy session in Terracotta's indoor warm pool, sauna and spa. Perfect after a day out.", "indoor swimming pool hotel", { location: "Terracotta Hotel & Resort" }],
  ["dl-resort-games", "Billiards, ping-pong & karaoke night", "resort", 120, ["evening", "night"], "Stay in: the resort has a billiards room, table tennis, foosball and karaoke. Cheap, cosy group fun.", "billiards table", { location: "Terracotta Hotel & Resort" }],
  ["dl-resort-bbq", "Private BBQ at the resort", "resort", 150, ["evening"], "Ask the resort to set up BBQ grills in the garden by the lake — great for a group dinner.", "barbecue grill party", { location: "Terracotta Hotel & Resort", tip: "Arrange a day in advance." }],
  ["dl-montagne", "Dinner at Montagne (in-resort)", "food", 90, ["evening"], "Terracotta's restaurant: Vietnamese, international and European menu with lake views.", "Tuyen Lam lake", { location: "Terracotta Hotel & Resort" }],
  ["dl-truclam", "Trúc Lâm Zen Monastery + Robin Hill cable car", "sight", 150, ["morning", "afternoon"], "Peaceful hilltop monastery ~1 km from the resort. Ride the cable car over pine forest to/from Robin Hill.", "Truc Lam monastery Dalat", { location: "Trúc Lâm Zen Monastery, Tuyền Lâm", price: "Cable car ~100–150k VND" }],
  ["dl-tuyenlam-kayak", "Sunrise kayak / SUP on Tuyền Lâm Lake", "nature", 90, ["sunrise", "morning"], "Misty mornings on the lake right next to the resort. Kayak or stand-up paddle through the fog.", "Tuyen Lam lake", { location: "Tuyền Lâm Lake" }],
  ["dl-datanla", "Datanla Falls + Alpine Coaster", "adventure", 120, ["morning", "afternoon"], "Top-rated attraction: ride the alpine coaster down through the forest to the waterfall. 10 min from the resort.", "Datanla waterfall", { location: "Datanla Falls, Prenn Pass", price: "Coaster ~200–250k VND" }],
  ["dl-canyoning", "Canyoning at Datanla", "adventure", 300, ["morning"], "Abseil down waterfalls, cliff jump and slide through the canyon with a guide. Half-day adrenaline.", "canyoning waterfall abseiling", { location: "Datanla area", tip: "Book a tour 1–2 days ahead; bring dry clothes." }],
  ["dl-claytunnel", "Clay Tunnel (Đường hầm điêu khắc)", "sight", 90, ["morning", "afternoon"], "Giant red-clay sculptures of Đà Lạt's history and landmarks, near Tuyền Lâm Lake.", "Dalat clay tunnel", { location: "Đường hầm điêu khắc, Tuyền Lâm" }],
  ["dl-prenn", "Prenn Waterfall", "nature", 60, ["morning", "afternoon"], "Easy-to-reach waterfall park at the edge of the city with a walk-behind-the-falls path.", "Prenn falls Dalat", { location: "Prenn Pass" }],
  ["dl-mongo", "Fresh Garden & Mongo Land", "sight", 150, ["morning", "afternoon"], "Flower gardens, Mongolian-style photo spots and farm vibes — very Instagrammable.", "Dalat flower garden", { location: "Lạc Dương" }],

  // --- City sights ---
  ["dl-crazyhouse", "Crazy House (Biệt thự Hằng Nga)", "sight", 60, ["morning", "afternoon"], "Surreal, Gaudí-style treehouse villa of tunnels, bridges and odd rooms. One of Đà Lạt's most famous spots.", "Crazy House Dalat", { location: "3 Huỳnh Thúc Kháng" }],
  ["dl-xuanhuong", "Xuân Hương Lake walk / swan boats", "sight", 60, ["morning", "sunset", "evening"], "The lake in the heart of town. Walk the loop, rent a swan boat, enjoy the lights at night.", "Xuan Huong lake Dalat", { location: "Xuân Hương Lake" }],
  ["dl-lamvien", "Lâm Viên Square (artichoke glass dome)", "sight", 45, ["afternoon", "evening"], "Iconic giant artichoke & wild-sunflower glass buildings by the lake — main Flower Festival stage.", "Lam Vien square Dalat", { location: "Quảng trường Lâm Viên" }],
  ["dl-flowerfest", "Đà Lạt Flower Festival 2026 events", "event", 120, ["afternoon", "evening"], "11th Flower Festival — theme 'harmony of flowers and music': flower displays, jazz on Xuân Hương Lake, brocade culture festival. Program runs through 31/12.", "Dalat flower festival", { location: "Lâm Viên Square / Xuân Hương Lake", tip: "Check the festival schedule close to the date — some shows are evening only." }],
  ["dl-station", "Đà Lạt Railway Station", "sight", 45, ["morning", "afternoon"], "Art-deco 1930s station with vintage trains — great photos. Optional scenic train to Trại Mát.", "Dalat railway station", { location: "1 Quang Trung" }],
  ["dl-linhphuoc", "Linh Phước Pagoda (mosaic dragon)", "sight", 60, ["morning", "afternoon"], "Stunning pagoda covered in broken-porcelain mosaics, with a 49 m dragon. Combine with the train to Trại Mát.", "Linh Phuoc pagoda", { location: "Trại Mát" }],
  ["dl-domaine", "Domaine de Marie Church", "sight", 30, ["morning", "afternoon"], "Pink French-colonial church on a hill with lovely gardens.", "Domaine de Marie Dalat", { location: "1 Ngô Quyền" }],
  ["dl-cathedral", "Đà Lạt Cathedral (Chicken Church)", "sight", 30, ["morning", "afternoon", "evening"], "Gothic-style cathedral with a rooster on the spire, right in the centre.", "Dalat cathedral", { location: "15 Trần Phú" }],
  ["dl-baodai", "Bảo Đại Summer Palace", "sight", 60, ["morning", "afternoon"], "The last emperor's 1930s summer villa, preserved with original furniture.", "Bao Dai summer palace Dalat", { location: "Triệu Việt Vương" }],
  ["dl-valley", "Valley of Love (Thung lũng Tình Yêu)", "sight", 90, ["morning", "afternoon"], "Classic park with lake, flower farms and photo sets. Popular during the Flower Festival.", "Valley of Love Dalat", { location: "Phù Đổng Thiên Vương" }],
  ["dl-flowerpark", "Đà Lạt Flower Park", "nature", 75, ["morning", "afternoon"], "Big city flower garden by Xuân Hương Lake — peak bloom in December.", "Dalat flower park", { location: "Trần Quốc Toản" }],
  ["dl-langbiang", "Langbiang Mountain jeep ride", "adventure", 180, ["morning", "afternoon"], "Jeep up to the Radar peak for panoramic views of the highlands, or hike the trail.", "Langbiang mountain", { location: "Lạc Dương (~12 km north)" }],
  ["dl-cloud", "Cloud hunting at sunrise (săn mây)", "nature", 180, ["sunrise"], "Leave ~4:30 to watch a sea of clouds roll over the hills (e.g. Cầu Đất hills). Magical if the weather plays along.", "Cau Dat tea hill Dalat", { location: "Cầu Đất (~25 km)", tip: "Very early start — maybe the morning after a quiet night!" }],
  ["dl-caudat", "Cầu Đất tea hills", "nature", 150, ["morning"], "Rolling green tea plantations and an old French tea factory. Bring a coat.", "tea plantation Cau Dat", { location: "Cầu Đất (~25 km)" }],
  ["dl-strawberry", "Strawberry farm picking", "nature", 60, ["morning", "afternoon"], "Pick your own strawberries in a greenhouse farm — December is strawberry season.", "strawberry farm greenhouse", { location: "Various farms around Đà Lạt" }],
  ["dl-elephant", "Elephant Falls + Linh Ẩn Pagoda big Buddha", "nature", 150, ["morning", "afternoon"], "Wild, powerful waterfall you can scramble down beside; giant laughing Buddha next door.", "Elephant falls Dalat", { location: "Nam Ban (~30 km)" }],

  // --- Food ---
  ["dl-nightmarket", "Đà Lạt Night Market street food", "food", 120, ["evening", "night"], "Grilled rice paper, sweet potatoes, hot soy milk, corn — browse and graze. Top-rated by visitors.", "Dalat night market", { location: "Nguyễn Thị Minh Khai, Đà Lạt Market" }],
  ["dl-laugala", "Chicken hotpot with lá é (lẩu gà lá é)", "food", 90, ["evening"], "Đà Lạt's signature hotpot — chicken with peppery lá é leaves. Perfect for cold nights.", "Vietnamese hot pot", { location: "e.g. Tao Ngộ, 5 Đường 3/4", price: "~300–450k per pot" }],
  ["dl-banhcan", "Bánh căn breakfast", "food", 45, ["morning"], "Tiny crispy rice pancakes with quail egg, dipped in fish sauce & meatball broth.", "banh can", { location: "e.g. Bánh căn Lệ / Nhà Chung" }],
  ["dl-banhmi", "Bánh mì xíu mại", "food", 30, ["morning"], "Đà Lạt-style breakfast: bread dipped in a bowl of pork meatball broth.", "banh mi Vietnam", { location: "Hoàng Diệu street" }],
  ["dl-nem", "Nem nướng (grilled pork rolls)", "food", 60, ["afternoon", "evening"], "Wrap grilled pork sausage with herbs & rice paper, dip in the famous thick sauce.", "nem nuong", { location: "e.g. Nem nướng Bà Hùng" }],
  ["dl-bbqtile", "BBQ on clay tiles (nướng ngói)", "food", 120, ["evening"], "Local-style group BBQ grilled on terracotta roof tiles — fun and cheap for a big table.", "Vietnamese barbecue", { location: "Various spots in town" }],
  ["dl-artistalley", "Artist Alley Restaurant", "food", 90, ["evening"], "Cosy, art-filled restaurant with live guitar; Vietnamese and Western dishes.", "Dalat restaurant", { location: "124 Phan Đình Phùng" }],
  ["dl-rabelais", "Le Rabelais (fine dining)", "food", 120, ["evening"], "French fine dining in the colonial Dalat Palace hotel, overlooking Xuân Hương Lake. For a fancy night.", "Dalat Palace hotel", { location: "Dalat Palace Heritage Hotel" }],
  ["dl-trongdong", "Trống Đồng Restaurant", "food", 75, ["afternoon", "evening"], "Well-loved local restaurant for Vietnamese home-style dishes.", "Vietnamese food", { location: "220 Phan Đình Phùng" }],
  ["dl-avocado", "Avocado ice cream & chè", "food", 30, ["afternoon", "evening"], "Kem bơ — creamy avocado smoothie topped with coconut ice cream. A Đà Lạt must.", "avocado ice cream", { location: "Near the market" }],

  // --- Cafés ---
  ["dl-melinh", "Mê Linh Coffee Garden", "cafe", 75, ["morning", "afternoon"], "Coffee farm café with sweeping valley views; try weasel coffee and see the plantation.", "coffee plantation Vietnam", { location: "Tà Nung (~15 km)" }],
  ["dl-lungchung", "Lưng Chừng Café (forest café)", "cafe", 75, ["morning", "afternoon"], "Peaceful café in the middle of a pine forest with a flower garden.", "pine forest Dalat", { location: "Hẻm 31 Sào Nam" }],
  ["dl-sunsetcafe", "Sunset café on the hills", "cafe", 90, ["sunset"], "Pick one of the hillside cafés (e.g. Tiệm cà phê Túi Mơ To) to watch the sun drop over greenhouses and pine hills.", "Dalat sunset hills", { location: "Hẻm 31 Sào Nam area" }],
  ["dl-specialty", "Specialty coffee crawl", "cafe", 90, ["morning", "afternoon"], "Đà Lạt grows great arabica — hop between roasters like Là Việt and An Café.", "arabica coffee beans", { location: "Central Đà Lạt" }],

  // --- Night ---
  ["dl-maze", "Maze Bar (100 Roofs)", "nightlife", 90, ["evening", "night"], "A bar inside a labyrinth of caves, staircases and hidden rooms. Weird and wonderful.", "Dalat night", { location: "57 Phan Bội Châu" }],
  ["dl-escape", "Escape Bar — live music", "nightlife", 120, ["night"], "1970s-style bar with live blues, rock and reggae, 5 min from the lake.", "live music bar band", { location: "94 Bùi Thị Xuân" }],
  ["dl-latenight", "Late-night food run", "food", 60, ["night"], "Hot soy milk, bánh ướt lòng gà, grilled rice paper — Đà Lạt eats until late.", "Vietnamese street food night", { location: "Around the market" }],
];

const PHANTHIET: S[] = [
  // --- Sights & nature ---
  ["pt-whitedunes", "White Sand Dunes sunrise + ATV", "adventure", 210, ["sunrise", "morning"], "Bàu Trắng's huge white dunes and lotus lake. Go for sunrise and race ATVs / jeeps up the dunes.", "Mui Ne white sand dunes", { location: "Bàu Trắng (~45 min from Mũi Né)", tip: "Jeep tours pick up ~4:30am and combine dunes, fishing village and Fairy Stream." }],
  ["pt-reddunes", "Red Sand Dunes at sunset", "nature", 90, ["sunset"], "Close to the main strip. Slide down on plastic sleds and watch the sunset.", "Mui Ne red sand dunes", { location: "Mũi Né, north of the strip" }],
  ["pt-fairy", "Fairy Stream (Suối Tiên)", "nature", 60, ["morning", "afternoon"], "Wade barefoot up an ankle-deep stream between red & white sandstone formations.", "Fairy stream Mui Ne", { location: "40 Huỳnh Thúc Kháng", price: "~15k VND", tip: "Wear shorts & slippers." }],
  ["pt-fishing", "Mũi Né Fishing Village & basket boats", "sight", 60, ["sunrise", "morning"], "Early morning the bay fills with colourful round basket boats unloading the night's catch.", "Mui Ne fishing village basket boats", { location: "Mũi Né harbour" }],
  ["pt-jeep", "Sand dunes jeep tour (sunrise or sunset)", "adventure", 240, ["sunrise", "afternoon"], "The easy combo: jeep with driver hits the white dunes, red dunes, fishing village and Fairy Stream.", "jeep sand dunes Vietnam", { location: "Pick-up from hotel" }],
  ["pt-poshanu", "Po Sah Inu Cham Towers", "sight", 60, ["morning", "afternoon"], "9th-century Cham temple towers on a hill with views over Phan Thiết.", "Po Sah Inu", { location: "Phú Hài, ~6 km west of Mũi Né" }],
  ["pt-museum", "Fishing Village Museum (Làng Chài Xưa)", "sight", 90, ["morning", "afternoon"], "Interactive museum of the 300-year fishing & fish sauce history of the region.", "fish sauce barrels Phan Thiet", { location: "Mũi Né" }],
  ["pt-kega", "Kê Gà Lighthouse", "sight", 180, ["morning", "afternoon"], "Oldest lighthouse in Vietnam on a rocky islet, reached by boat or wading at low tide.", "Ke Ga lighthouse", { location: "Tân Thành (~30 km south)" }],
  ["pt-tacu", "Tà Cú Mountain cable car + Reclining Buddha", "sight", 180, ["morning"], "Cable car up a jungle mountain to a 49 m reclining Buddha.", "Ta Cu mountain Buddha", { location: "Hàm Thuận Nam (~30 km)" }],
  ["pt-watertower", "Phan Thiết Water Tower & Cà Ty river", "sight", 60, ["evening"], "Symbol of the city, lit up at night; stroll the river promenade.", "Phan Thiet water tower", { location: "Phan Thiết centre" }],
  ["pt-dragonfruit", "Dragon fruit farm visit", "nature", 60, ["morning", "afternoon", "night"], "Bình Thuận is the dragon-fruit capital — at night the farms glow with thousands of lamps.", "dragon fruit farm", { location: "Hàm Thuận Nam / Bắc" }],
  ["pt-beach", "Lazy beach day", "chill", 180, ["morning", "afternoon"], "Sunbeds, coconuts, swimming. Try Hòn Rơm / Suối Nước beaches for softer sand.", "Mui Ne beach", { location: "Hòn Rơm / Suối Nước" }],
  ["pt-kite", "Kitesurfing / windsurf lesson", "adventure", 150, ["afternoon"], "Mũi Né is one of Asia's kitesurf capitals — December has strong, steady wind. Beginner lessons available.", "Mui Ne kitesurfing", { location: "Ham Tiến / Suối Nước kite schools" }],
  ["pt-sup", "Stand-up paddle / sailing", "adventure", 90, ["morning"], "Calmer morning water is great for SUP or a small sailboat.", "stand up paddle sea", { location: "Beach clubs along Nguyễn Đình Chiểu" }],
  ["pt-squid", "Night squid fishing trip", "adventure", 180, ["night"], "Go out on a local boat under bright lamps to catch squid, then grill it on board.", "squid fishing boat lights", { location: "Mũi Né harbour" }],
  ["pt-spa", "Resort spa & massage", "chill", 120, ["afternoon"], "Recovery session after the dunes — many resorts along the strip have good spas.", "spa massage", { location: "Along Nguyễn Đình Chiểu" }],

  // --- Food ---
  ["pt-boke", "Seafood at Bờ Kè Mũi Né", "food", 120, ["evening"], "Seafood street by the water: choose live shrimp, crab, scallops, squid — they grill it on the spot.", "grilled seafood Vietnam", { location: "Bờ Kè, Mũi Né", tip: "Agree the price per kg before cooking." }],
  ["pt-lamtong", "Lâm Tòng seafood (beachfront)", "food", 90, ["afternoon", "evening"], "Long-running beachfront seafood spot with sea view — popular and good value.", "seafood restaurant beach", { location: "Nguyễn Đình Chiểu, Hàm Tiến" }],
  ["pt-motnang", "Mot Nang Seafood (seaside)", "food", 90, ["evening"], "Seaside seafood restaurant & cocktail bar on the strip.", "seafood platter", { location: "Nguyễn Đình Chiểu" }],
  ["pt-bibo", "Quán Bi Bo seafood", "food", 90, ["evening"], "Local seafood favourite with fresh catch and friendly service.", "Vietnamese seafood", { location: "Nguyễn Đình Chiểu" }],
  ["pt-banhcan", "Phan Thiết bánh căn & bánh xèo breakfast", "food", 45, ["morning"], "Local breakfast — mini rice pancakes with squid/shrimp and fish sauce.", "banh xeo", { location: "Phan Thiết centre" }],
  ["pt-goica", "Gỏi cá mai (raw fish salad)", "food", 60, ["afternoon", "evening"], "Bình Thuận specialty: herring salad with toasted rice powder, wrapped in rice paper & herbs.", "Vietnamese fish salad", { location: "Phan Thiết" }],
  ["pt-gmv", "Good Morning Vietnam (Italian)", "food", 90, ["evening"], "Highly-rated wood-fired pizza & pasta on the strip — good break from seafood.", "pizza wood fired", { location: "Nguyễn Đình Chiểu" }],
  ["pt-sandals", "Sandals at Anantara (beachfront)", "food", 90, ["afternoon"], "Upscale beachfront lunch at the Anantara resort.", "Anantara Mui Ne", { location: "12A Nguyễn Đình Chiểu" }],
  ["pt-breeze", "Breeze Restaurant & Bar (infinity pool view)", "food", 90, ["sunset", "evening"], "Open-air restaurant overlooking an infinity pool and Mũi Né beach. Good cocktails.", "infinity pool sea view", { location: "Mui Ne Hills Bliss Hotel" }],

  // --- Beach clubs & nightlife ---
  ["pt-nirvana", "Nirvana Beach Club", "nightlife", 180, ["afternoon", "evening", "night"], "Top-rated beach club: shisha, cocktails, fire shows, beach parties. 2-for-1 happy hour 9–11pm.", "beach club night party", { location: "122 Nguyễn Đình Chiểu, Hàm Tiến", tip: "Open ~9:30am–1am." }],
  ["pt-pogo", "Pogo Beach Club", "nightlife", 180, ["sunset", "night"], "Open-air club with a beanbag deck for sunset and international DJs (deep house → reggae).", "beach bar sunset beanbags", { location: "138 Nguyễn Đình Chiểu" }],
  ["pt-dragon", "Dragon Beach Lounge & Club", "nightlife", 180, ["night"], "Mũi Né's long-running late-night club right on the beach. Chill bar + dance floor, open till ~3am.", "nightclub dance floor", { location: "120/1 Nguyễn Đình Chiểu" }],
  ["pt-jibes", "Jibe's Beach Club (Suối Nước)", "nightlife", 180, ["afternoon", "evening"], "Private beach at Full Moon Village: rooftop parties, BBQ buffets and kite/windsurf lessons.", "beach club rooftop party", { location: "Full Moon Village, Suối Nước" }],
  ["pt-aloha", "Aloha Beach Club (NovaWorld)", "nightlife", 180, ["afternoon", "night"], "Tropical beach club at NovaWorld Phan Thiết — food by day, big party atmosphere at night.", "tropical beach club", { location: "NovaWorld Phan Thiết" }],
  ["pt-dejavu", "Déjà Vu Restaurant & Bar", "nightlife", 150, ["evening", "night"], "Busy late-night spot with an eclectic EDM / hip-hop / house mix.", "cocktail bar night", { location: "122 Nguyễn Đình Chiểu" }],
  ["pt-joes", "Joe's Café — live music", "nightlife", 120, ["evening", "night"], "Beachside café-bar with nightly live bands. Easy-going drinks.", "live band acoustic bar", { location: "Nguyễn Đình Chiểu" }],
  ["pt-sunsetbeach", "Sunset on the Beach café", "cafe", 90, ["sunset"], "Beach-side café to watch the sky turn gold with a drink in hand.", "Mui Ne sunset", { location: "Mũi Né" }],
  ["pt-paris", "Paris Night Club", "nightlife", 150, ["night"], "Loud and lively club in the backpacker area if we want to dance late.", "nightclub lights", { location: "Hàm Tiến" }],
  ["pt-bonfire", "Beach bonfire & speaker night", "chill", 150, ["night"], "BYO drinks, a bluetooth speaker and a bonfire on a quiet beach (ask the resort first).", "beach bonfire night", { location: "Resort beach" }],
  ["pt-nye", "New Year's Eve countdown & fireworks", "event", 180, ["night"], "Lâm Đồng holds countdown fireworks in Phan Thiết; last year crowds watched fireworks over the Mũi Né coastal road too. Combine with a beach club party.", "fireworks over sea", { location: "Phan Thiết centre / Mũi Né coastal road", tip: "Check the official 2027 countdown locations around 25/12; leave early, roads get packed." }],
  ["pt-newyearrun", "New Year's Day sunrise swim / run", "chill", 60, ["sunrise", "morning"], "Start 2027 with a sunrise dip or beach run — Phan Thiết hosts a New Year's Day run.", "sunrise beach Vietnam", { location: "Phan Thiết beach" }],
];

function toActivity(city: City, s: S): Activity {
  const [id, title, category, durationMin, bestTime, description, q, extra] = s;
  return {
    id,
    title,
    city,
    category,
    durationMin,
    bestTime,
    description,
    imageQuery: q,
    price: extra?.price,
    location: extra?.location,
    tip: extra?.tip,
    createdBy: "Trip bot 🤖",
    createdAt: Date.UTC(2026, 10, 26),
    seeded: true,
  };
}

export const SEED_ACTIVITIES: Activity[] = [
  ...DALAT.map((s) => toActivity("dalat", s)),
  ...PHANTHIET.map((s) => toActivity("phanthiet", s)),
];
