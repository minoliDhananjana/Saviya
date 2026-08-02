import floodImage from "../assets/images/Matara Flood Recovery.png";
import landslideImage from "../assets/images/Badulla Recovery.png";
import cycloneImage from "../assets/images/Bridging hope initiative.png";
import droughtImage from "../assets/images/Manner Drough Reilef.png";
import stormImage from "../assets/images/Sarvodaya.png";
import defaultImage from "../assets/images/Manusath Derana.png";

const TYPE_IMAGES = {
  Flood: floodImage,
  Landslide: landslideImage,
  Cyclone: cycloneImage,
  Drought: droughtImage,
  Storm: stormImage,
};

export const campaignImage = (c) => {
  if (c?.coverImage) return c.coverImage;
  return TYPE_IMAGES[c?.type] || defaultImage;
};