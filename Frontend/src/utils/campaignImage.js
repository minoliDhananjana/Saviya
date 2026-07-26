const TYPE_SEEDS = { Flood: "flood-relief", Landslide: "landslide-relief", Cyclone: "cyclone-relief", Drought: "drought-relief", Storm: "storm-relief" };

export const campaignImage = (c) => c.coverImage || `https://picsum.photos/seed/${TYPE_SEEDS[c.type] || "relief"}-${c._id}/600/400`;
