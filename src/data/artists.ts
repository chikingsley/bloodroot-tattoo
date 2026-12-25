export interface PortfolioItem {
  readonly id: string;
  readonly src: string;
  readonly poster?: string;
  readonly type: "image" | "video";
  readonly alt: string;
  readonly permalink?: string;
  readonly source?: "curated" | "instagram";
}

export interface EmailBookingInfo {
  readonly instructions: string;
  readonly detailsUrl: string;
}

export interface Artist {
  readonly slug: string;
  readonly name: string;
  readonly profileImage: string;
  readonly bio: string;
  readonly instagramHandle: string;
  readonly instagramUrl: string;
  readonly email: string;
  readonly pronouns?: string;
  readonly website?: string;
  readonly emailBooking?: EmailBookingInfo;
  readonly bookingFormUrl?: string;
  readonly bookingFormLabel?: string;
  readonly portfolio: readonly PortfolioItem[];
}

const ROCKY_PHOTOS = [
  "A colorful shelf with flowers, framed art and a stained-glass lamp",
  "Black and grey bird with outstretched wings across a shoulder",
  "Turquoise crab with pink waves in its shell",
  "Golden flowers with dark leaves on an upper arm",
  "Blackwork cat gazing up at stars",
  "A turquoise hummingbird hovering beside pink petals",
  "A cat in a green top hat with orange stars",
  "Fine-line butterfly with a star between its wings",
  "A lava lamp, flowers and a fishbowl on curved shelves",
] as const;

const buildPortfolio = (
  slug: string,
  artistName: string,
  imageCount: number,
  videoCount: number,
  descriptions: readonly string[] = []
): readonly PortfolioItem[] => {
  const items: PortfolioItem[] = [];

  for (let i = 1; i <= imageCount; i += 1) {
    const padded = String(i).padStart(3, "0");
    items.push({
      alt: descriptions[i - 1] ?? `${artistName} tattoo portfolio piece ${i}`,
      id: `${slug}-tattoo-${padded}`,
      src: `/artists/${slug}/portfolio/tattoo-${padded}.jpg`,
      type: "image",
    });
  }

  for (let i = 1; i <= videoCount; i += 1) {
    const padded = String(i).padStart(3, "0");
    items.push({
      alt: `${artistName} tattoo process reel ${i}`,
      id: `${slug}-video-${padded}`,
      poster: `/artists/${slug}/portfolio/video-${padded}-poster.webp`,
      src: `/artists/${slug}/portfolio/video-${padded}.mp4`,
      type: "video",
    });
  }

  return items;
};

export const ARTISTS: readonly Artist[] = [
  {
    bio: "Interested in Black & Gray and Color tattoos. Styles: Illustrative, Realism, Surreal Imagery, Animals, Nature, & Most things Pop Culture.",
    email: "Kelechinks@gmail.com",
    instagramHandle: "@kelech",
    instagramUrl: "https://www.instagram.com/kelech/",
    name: "Kelechi",
    portfolio: buildPortfolio("kelechi", "Kelechi", 21, 4),
    profileImage: "/artists/kelechi/profile.webp",
    slug: "kelechi",
  },
  {
    bio: "Interested in Black & Gray Fine Line tattoos. Botanical, Neo Traditional, Realism.",
    email: "GreeneWitchTattoo@gmail.com",
    instagramHandle: "@greenewitchtattoo",
    instagramUrl: "https://www.instagram.com/greenewitchtattoo/",
    name: "Alex",
    portfolio: buildPortfolio("alex", "Alex", 5, 2),
    profileImage: "/artists/alex/profile.webp",
    slug: "alex",
  },
  {
    bio: "Interested in Black & Gray Nature Tattoos. Birds, Bugs, Reptiles, Amphibians, Flora & Fauna.",
    bookingFormLabel: "New client form",
    bookingFormUrl: "https://forms.gle/1NsvCjkU8yKuruf76",
    email: "InkByJameson@gmail.com",
    instagramHandle: "@inkbyjameson",
    instagramUrl: "https://www.instagram.com/inkbyjameson/",
    name: "Jameson",
    portfolio: buildPortfolio("jameson", "Jameson", 20, 0),
    profileImage: "/artists/jameson/profile.webp",
    slug: "jameson",
  },
  {
    bio: "Interested in animals, whimsical imagery, neo-traditional, traditional, ornamental, and blackwork.",
    email: "rockylovetattoos@gmail.com",
    emailBooking: {
      detailsUrl: "https://www.rockylove.com/contact",
      instructions:
        "Email Rocky's booking manager, Kimmy, with your idea, placement, approximate size, and any references. Allow 3 to 5 business days for a reply. Rocky doesn't book through Instagram messages.",
    },
    instagramHandle: "@rockylovetattoos",
    instagramUrl: "https://www.instagram.com/rockylovetattoos/",
    name: "Rocky",
    portfolio: buildPortfolio(
      "rocky",
      "Rocky",
      ROCKY_PHOTOS.length,
      0,
      ROCKY_PHOTOS
    ),
    profileImage: "/artists/rocky/profile.webp",
    pronouns: "she/they",
    slug: "rocky",
    website: "rockylove.com",
  },
];

export const getArtistBySlug = (slug: string | undefined): Artist | undefined =>
  ARTISTS.find((artist) => artist.slug === slug);
