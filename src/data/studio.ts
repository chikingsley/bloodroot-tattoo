export interface StudioInfo {
  readonly name: string;
  readonly shortName: string;
  readonly addressLine1: string;
  readonly addressLine2: string;
  readonly cityState: string;
  readonly hoursPolicy: string;
  readonly bookingNote: string;
  readonly consentFormUrl: string;
  readonly googleMapsUrl: string;
  readonly appleMapsUrl: string;
  readonly instagramHandle: string;
  readonly instagramUrl: string;
}

export const STUDIO: StudioInfo = {
  addressLine1: "1315 Airport Blvd, Building 2",
  addressLine2: "Morgantown, WV 26505",
  appleMapsUrl:
    "https://maps.apple.com/?address=1315%20Airport%20Blvd,%20Morgantown,%20WV%20%2026505,%20United%20States&auid=16923173297707582356&ll=39.651048,-79.924780&lsp=9902&q=Bloodroot%20Tattoo%20Collective&t=m",
  bookingNote: "Contact your chosen artist directly to inquire and book.",
  cityState: "Morgantown, WV",
  consentFormUrl: "https://link.inkedin.tools/widget/form/i9sPtInFOwsmfuBzlDfl",
  googleMapsUrl: "https://www.google.com/maps?cid=2353006030271681097",
  hoursPolicy:
    "By appointment only, except during special tattoo flash events.",
  instagramHandle: "@bloodroottattoocollective",
  instagramUrl: "https://www.instagram.com/bloodroottattoocollective/",
  name: "Bloodroot Tattoo Collective",
  shortName: "Bloodroot",
};
