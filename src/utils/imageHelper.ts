import { ImageSourcePropType } from 'react-native';
import { getBaseUrl } from '@/services/api';

export const BOWL_EMPTY_IMAGE: ImageSourcePropType = require('../../assets/images/bowl-empty.png');
export const HERO_IMAGE: ImageSourcePropType = require('../../assets/images/hero-bowl.jpg');
export const FARM_IMAGE: ImageSourcePropType = require('../../assets/images/farm-to-bowl.jpg');
export const DEFAULT_FOOD_IMAGE: ImageSourcePropType = require('../../assets/images/hero-bowl.jpg');

export const INGREDIENT_IMAGES: Record<string, ImageSourcePropType> = {
  // Bases
  'sushi-rice': require('../../assets/images/sushi-rice.JPG'),
  'brown-rice': require('../../assets/images/brown-rice.png'),
  'mixed-greens': require('../../assets/images/mixed-green.JPG'),

  // Proteins
  'salmon': require('../../assets/images/salmon.JPG'),
  'chicken': require('../../assets/images/chicken.JPG'),
  'tofu': require('../../assets/images/tofu.JPG'),
  'tuna': require('../../assets/images/tuna.JPG'),

  // Vegetables
  'cucumber': require('../../assets/images/cucumber.JPG'),
  'carrot': require('../../assets/images/carrot.JPG'),
  'avocado': require('../../assets/images/avocado.JPG'),
  'edamame': require('../../assets/images/edamame.JPG'),

  // Toppings
  'sesame-seeds': require('../../assets/images/sesame-seed.JPG'),
  'seaweed': require('../../assets/images/seaweed.JPG'),

  // Dressings
  'ponzu': require('../../assets/images/ponzu-sauce.JPG'),
  'sesame-dressing': require('../../assets/images/sesame-seed-sauce.JPG'),
  'spicy-mayo': require('../../assets/images/spicy-mayo.JPG'),
};

const LOCAL_IMAGES: Record<string, ImageSourcePropType> = {
  // Bowls & Dishes
  'bowl-empty.png': BOWL_EMPTY_IMAGE,
  'earth-bowl.jpg': require('../../assets/images/earth-bowl.jpg'),
  'farm-to-bowl.jpg': require('../../assets/images/farm-to-bowl.jpg'),
  'hero-bowl.jpg': require('../../assets/images/hero-bowl.jpg'),
  'salmon-signature.jpg': require('../../assets/images/salmon-signature.jpg'),
  'shrimp-garden.jpg': require('../../assets/images/shrimp-garden.jpg'),
  'teriyaki-chicken.jpg': require('../../assets/images/teriyaki-chicken.jpg'),

  // Exact ingredient filenames
  'avocado.JPG': require('../../assets/images/avocado.JPG'),
  'brown-rice.png': require('../../assets/images/brown-rice.png'),
  'carrot.JPG': require('../../assets/images/carrot.JPG'),
  'chicken.JPG': require('../../assets/images/chicken.JPG'),
  'cucumber.JPG': require('../../assets/images/cucumber.JPG'),
  'edamame.JPG': require('../../assets/images/edamame.JPG'),
  'mixed-green.JPG': require('../../assets/images/mixed-green.JPG'),
  'ponzu-sauce.JPG': require('../../assets/images/ponzu-sauce.JPG'),
  'salmon.JPG': require('../../assets/images/salmon.JPG'),
  'seaweed.JPG': require('../../assets/images/seaweed.JPG'),
  'sesame-seed.JPG': require('../../assets/images/sesame-seed.JPG'),
  'sesame-seed-sauce.JPG': require('../../assets/images/sesame-seed-sauce.JPG'),
  'spicy-mayo.JPG': require('../../assets/images/spicy-mayo.JPG'),
  'sushi-rice.JPG': require('../../assets/images/sushi-rice.JPG'),
  'tofu.JPG': require('../../assets/images/tofu.JPG'),
  'tuna.JPG': require('../../assets/images/tuna.JPG'),

  // Common aliases & case/spelling variants for safety
  'avocado.jpg': require('../../assets/images/avocado.JPG'),
  'brown-rice.jpg': require('../../assets/images/brown-rice.png'),
  'carrot.jpg': require('../../assets/images/carrot.JPG'),
  'carrots.JPG': require('../../assets/images/carrot.JPG'),
  'carrots.jpg': require('../../assets/images/carrot.JPG'),
  'chicken.jpg': require('../../assets/images/chicken.JPG'),
  'cucumber.jpg': require('../../assets/images/cucumber.JPG'),
  'edamame.jpg': require('../../assets/images/edamame.JPG'),
  'mixed-green.jpg': require('../../assets/images/mixed-green.JPG'),
  'mixed-greens.JPG': require('../../assets/images/mixed-green.JPG'),
  'mixed-greens.jpg': require('../../assets/images/mixed-green.JPG'),
  'ponzu-sauce.jpg': require('../../assets/images/ponzu-sauce.JPG'),
  'ponzu.jpg': require('../../assets/images/ponzu-sauce.JPG'),
  'ponzu.JPG': require('../../assets/images/ponzu-sauce.JPG'),
  'salmon.jpg': require('../../assets/images/salmon.JPG'),
  'seaweed.jpg': require('../../assets/images/seaweed.JPG'),
  'sesame-seed.jpg': require('../../assets/images/sesame-seed.JPG'),
  'sesame-seeds.JPG': require('../../assets/images/sesame-seed.JPG'),
  'sesame-seeds.jpg': require('../../assets/images/sesame-seed.JPG'),
  'sesame-seed-sauce.jpg': require('../../assets/images/sesame-seed-sauce.JPG'),
  'sesame-dressing.JPG': require('../../assets/images/sesame-seed-sauce.JPG'),
  'sesame-dressing.jpg': require('../../assets/images/sesame-seed-sauce.JPG'),
  'spicy-mayo.jpg': require('../../assets/images/spicy-mayo.JPG'),
  'sushi-rice.jpg': require('../../assets/images/sushi-rice.JPG'),
  'suhsi-rice.JPG': require('../../assets/images/sushi-rice.JPG'),
  'suhsi-rice.jpg': require('../../assets/images/sushi-rice.JPG'),
  'tofu.jpg': require('../../assets/images/tofu.JPG'),
  'tuna.jpg': require('../../assets/images/tuna.JPG'),
};

const ID_IMAGE_MAP: Record<string, ImageSourcePropType> = {
  // Menu items
  'salmon-signature': require('../../assets/images/salmon-signature.jpg'),
  'shrimp-garden': require('../../assets/images/shrimp-garden.jpg'),
  'teriyaki-chicken': require('../../assets/images/teriyaki-chicken.jpg'),
  'earth-bowl': require('../../assets/images/earth-bowl.jpg'),
  'harvest-salad': require('../../assets/images/earth-bowl.jpg'),
  'sesame-tofu': require('../../assets/images/farm-to-bowl.jpg'),
  'thai-crunch-salad': require('../../assets/images/farm-to-bowl.jpg'),
  'mediterranean-bowl': require('../../assets/images/hero-bowl.jpg'),
  'yuzu-salmon': require('../../assets/images/salmon-signature.jpg'),
  'avocado-greens': require('../../assets/images/earth-bowl.jpg'),

  // Ingredients by ID
  ...INGREDIENT_IMAGES,
};

export function getFoodImage(imagePath?: string | null, itemId?: string): ImageSourcePropType {
  if (imagePath) {
    const trimmed = imagePath.trim();

    // 1. Base64 data URI
    if (trimmed.startsWith('data:image/')) {
      return { uri: trimmed };
    }

    // 2. Full remote URL (http / https)
    if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
      return { uri: trimmed };
    }

    // 3. Backend-hosted uploaded image (/uploads/... or uploads/...)
    if (trimmed.startsWith('/uploads/') || trimmed.startsWith('uploads/')) {
      const cleanPath = trimmed.replace(/^\/+/, '');
      return { uri: `${getBaseUrl()}/${cleanPath}` };
    }

    // 4. Local bundled assets referenced by filename (e.g. /assets/images/salmon-signature.jpg)
    const filename = trimmed.split('/').pop() || '';
    if (LOCAL_IMAGES[filename]) {
      return LOCAL_IMAGES[filename];
    }

    // 5. Other server-relative paths
    if (trimmed.startsWith('/')) {
      return { uri: `${getBaseUrl()}${trimmed}` };
    }
  }

  // 6. Fallback by menu item ID when backend image is absent
  if (itemId && ID_IMAGE_MAP[itemId]) {
    return ID_IMAGE_MAP[itemId];
  }

  return DEFAULT_FOOD_IMAGE;
}
