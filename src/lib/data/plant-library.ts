export type PlantLibraryEntry = {
  commonName: string;
  scientificName: string;
  category: 'vegetable' | 'herb' | 'fruit' | 'flower';
  daysToMaturity: number | null;
  harvestFrequencyDays: number | null;
  spacingCm: number | null;
  description: string;
  emoji: string;
  illustrationSlug: string | null;
};

export const PLANT_LIBRARY: PlantLibraryEntry[] = [
  { commonName: 'Tomato', scientificName: 'Solanum lycopersicum', category: 'vegetable', daysToMaturity: 75, spacingCm: 60, description: 'Warm-season fruit grown as vegetable.', emoji: '🍅' },
  { commonName: 'Cherry Tomato', scientificName: 'Solanum lycopersicum var. cerasiforme', category: 'vegetable', daysToMaturity: 65, spacingCm: 45, description: 'Small, prolific tomato variety.', emoji: '🍅' },
  { commonName: 'Zucchini', scientificName: 'Cucurbita pepo', category: 'vegetable', daysToMaturity: 50, spacingCm: 90, description: 'Prolific summer squash.', emoji: '🥒' },
  { commonName: 'Cucumber', scientificName: 'Cucumis sativus', category: 'vegetable', daysToMaturity: 55, spacingCm: 30, description: 'Cool, crisp summer vegetable.', emoji: '🥒' },
  { commonName: 'Bell Pepper', scientificName: 'Capsicum annuum', category: 'vegetable', daysToMaturity: 80, spacingCm: 45, description: 'Sweet pepper in red, yellow, or green.', emoji: '🫑' },
  { commonName: 'Hot Pepper', scientificName: 'Capsicum annuum', category: 'vegetable', daysToMaturity: 75, spacingCm: 45, description: 'Spicy pepper varieties.', emoji: '🌶️' },
  { commonName: 'Lettuce', scientificName: 'Lactuca sativa', category: 'vegetable', daysToMaturity: 45, spacingCm: 20, description: 'Cool-season leafy green.', emoji: '🥬' },
  { commonName: 'Spinach', scientificName: 'Spinacia oleracea', category: 'vegetable', daysToMaturity: 40, spacingCm: 15, description: 'Nutritious cool-season green.', emoji: '🥬' },
  { commonName: 'Kale', scientificName: 'Brassica oleracea var. sabellica', category: 'vegetable', daysToMaturity: 55, spacingCm: 45, description: 'Hardy leafy green, frost tolerant.', emoji: '🥬' },
  { commonName: 'Swiss Chard', scientificName: 'Beta vulgaris subsp. vulgaris', category: 'vegetable', daysToMaturity: 50, spacingCm: 30, description: 'Colorful leafy green.', emoji: '🥬' },
  { commonName: 'Broccoli', scientificName: 'Brassica oleracea var. italica', category: 'vegetable', daysToMaturity: 80, spacingCm: 45, description: 'Cool-season brassica.', emoji: '🥦' },
  { commonName: 'Cauliflower', scientificName: 'Brassica oleracea var. botrytis', category: 'vegetable', daysToMaturity: 85, spacingCm: 60, description: 'White-headed brassica.', emoji: '🥦' },
  { commonName: 'Cabbage', scientificName: 'Brassica oleracea var. capitata', category: 'vegetable', daysToMaturity: 90, spacingCm: 45, description: 'Dense-headed brassica.', emoji: '🥬' },
  { commonName: 'Carrot', scientificName: 'Daucus carota subsp. sativus', category: 'vegetable', daysToMaturity: 70, spacingCm: 8, description: 'Root vegetable, needs deep loose soil.', emoji: '🥕' },
  { commonName: 'Beet', scientificName: 'Beta vulgaris', category: 'vegetable', daysToMaturity: 55, spacingCm: 10, description: 'Root and leaf both edible.', emoji: '🟣' },
  { commonName: 'Radish', scientificName: 'Raphanus sativus', category: 'vegetable', daysToMaturity: 25, spacingCm: 5, description: 'Fast-maturing root, great for gaps.', emoji: '🔴' },
  { commonName: 'Garlic', scientificName: 'Allium sativum', category: 'vegetable', daysToMaturity: 240, spacingCm: 15, description: 'Plant in fall, harvest next summer.', emoji: '🧄' },
  { commonName: 'Onion', scientificName: 'Allium cepa', category: 'vegetable', daysToMaturity: 100, spacingCm: 10, description: 'Essential bulb vegetable.', emoji: '🧅' },
  { commonName: 'Potato', scientificName: 'Solanum tuberosum', category: 'vegetable', daysToMaturity: 90, spacingCm: 30, description: 'Staple tuber crop.', emoji: '🥔' },
  { commonName: 'Sweet Potato', scientificName: 'Ipomoea batatas', category: 'vegetable', daysToMaturity: 110, spacingCm: 30, description: 'Warm-season tuber.', emoji: '🍠' },
  { commonName: 'Corn', scientificName: 'Zea mays', category: 'vegetable', daysToMaturity: 80, spacingCm: 30, description: 'Plant in blocks for pollination.', emoji: '🌽' },
  { commonName: 'Bean (Bush)', scientificName: 'Phaseolus vulgaris', category: 'vegetable', daysToMaturity: 55, spacingCm: 10, description: 'Compact bean, no trellis needed.', emoji: '🫘' },
  { commonName: 'Bean (Pole)', scientificName: 'Phaseolus vulgaris', category: 'vegetable', daysToMaturity: 65, spacingCm: 15, description: 'Climbing bean, needs support.', emoji: '🫘' },
  { commonName: 'Pea (Snap)', scientificName: 'Pisum sativum var. macrocarpon', category: 'vegetable', daysToMaturity: 60, spacingCm: 8, description: 'Eat pod and pea together.', emoji: '🫛' },
  { commonName: 'Eggplant', scientificName: 'Solanum melongena', category: 'vegetable', daysToMaturity: 80, spacingCm: 60, description: 'Warm-season Mediterranean staple.', emoji: '🍆' },
  { commonName: 'Squash (Butternut)', scientificName: 'Cucurbita moschata', category: 'vegetable', daysToMaturity: 110, spacingCm: 90, description: 'Long-keeping winter squash.', emoji: '🎃' },
  { commonName: 'Pumpkin', scientificName: 'Cucurbita pepo', category: 'vegetable', daysToMaturity: 100, spacingCm: 120, description: 'Large sprawling vine.', emoji: '🎃' },
  { commonName: 'Watermelon', scientificName: 'Citrullus lanatus', category: 'fruit', daysToMaturity: 85, spacingCm: 120, description: 'Large warm-season fruit.', emoji: '🍉' },
  { commonName: 'Strawberry', scientificName: 'Fragaria × ananassa', category: 'fruit', daysToMaturity: null, spacingCm: 30, description: 'Perennial, produces runners.', emoji: '🍓' },
  { commonName: 'Basil', scientificName: 'Ocimum basilicum', category: 'herb', daysToMaturity: 30, spacingCm: 20, description: 'Warm-season aromatic herb.', emoji: '🌿' },
  { commonName: 'Parsley', scientificName: 'Petroselinum crispum', category: 'herb', daysToMaturity: 70, spacingCm: 20, description: 'Biennial herb, slow to germinate.', emoji: '🌿' },
  { commonName: 'Cilantro', scientificName: 'Coriandrum sativum', category: 'herb', daysToMaturity: 50, spacingCm: 15, description: 'Bolt-prone, succession plant.', emoji: '🌿' },
  { commonName: 'Dill', scientificName: 'Anethum graveolens', category: 'herb', daysToMaturity: 40, spacingCm: 20, description: 'Feathery herb, self-seeds readily.', emoji: '🌿' },
  { commonName: 'Chives', scientificName: 'Allium schoenoprasum', category: 'herb', daysToMaturity: 60, spacingCm: 20, description: 'Perennial allium herb.', emoji: '🌿' },
  { commonName: 'Oregano', scientificName: 'Origanum vulgare', category: 'herb', daysToMaturity: 80, spacingCm: 30, description: 'Hardy perennial Mediterranean herb.', emoji: '🌿' },
  { commonName: 'Thyme', scientificName: 'Thymus vulgaris', category: 'herb', daysToMaturity: 90, spacingCm: 20, description: 'Woody perennial herb.', emoji: '🌿' },
  { commonName: 'Rosemary', scientificName: 'Salvia rosmarinus', category: 'herb', daysToMaturity: null, spacingCm: 60, description: 'Perennial shrub herb.', emoji: '🌿' },
  { commonName: 'Mint', scientificName: 'Mentha spp.', category: 'herb', daysToMaturity: null, spacingCm: 30, description: 'Vigorous perennial — contain in pots.', emoji: '🌿' },
  { commonName: 'Lavender', scientificName: 'Lavandula angustifolia', category: 'herb', daysToMaturity: null, spacingCm: 45, description: 'Perennial, attracts pollinators.', emoji: '💜' },
  { commonName: 'Sage', scientificName: 'Salvia officinalis', category: 'herb', daysToMaturity: null, spacingCm: 45, description: 'Perennial, silvery leaves.', emoji: '🌿' },
  { commonName: 'Tarragon', scientificName: 'Artemisia dracunculus', category: 'herb', daysToMaturity: null, spacingCm: 45, description: 'Anise-flavored perennial herb.', emoji: '🌿' },
  { commonName: 'Fennel', scientificName: 'Foeniculum vulgare', category: 'herb', daysToMaturity: 65, spacingCm: 45, description: 'Keep away from most vegetables.', emoji: '🌿' },
  { commonName: 'Sunflower', scientificName: 'Helianthus annuus', category: 'flower', daysToMaturity: 80, spacingCm: 30, description: 'Tall pollinator attractor.', emoji: '🌻' },
  { commonName: 'Marigold', scientificName: 'Tagetes spp.', category: 'flower', daysToMaturity: 50, spacingCm: 20, description: 'Pest deterrent companion plant.', emoji: '🌼' },
  { commonName: 'Nasturtium', scientificName: 'Tropaeolum majus', category: 'flower', daysToMaturity: 55, spacingCm: 25, description: 'Edible flowers, deters aphids.', emoji: '🌺' },
  { commonName: 'Borage', scientificName: 'Borago officinalis', category: 'flower', daysToMaturity: 50, spacingCm: 30, description: 'Edible blue flowers, bee magnet.', emoji: '🔵' },
  { commonName: 'Blueberry', scientificName: 'Vaccinium corymbosum', category: 'fruit', daysToMaturity: null, spacingCm: 150, description: 'Perennial shrub, needs acidic soil.', emoji: '🫐' },
  { commonName: 'Raspberry', scientificName: 'Rubus idaeus', category: 'fruit', daysToMaturity: null, spacingCm: 60, description: 'Perennial canes, summer or fall bearing.', emoji: '🍓' },
  { commonName: 'Leek', scientificName: 'Allium ampeloprasum', category: 'vegetable', daysToMaturity: 120, spacingCm: 15, description: 'Long-season allium, mild flavor.', emoji: '🧅' },
  { commonName: 'Arugula', scientificName: 'Eruca vesicaria', category: 'vegetable', daysToMaturity: 30, spacingCm: 15, description: 'Fast-growing peppery salad green.', emoji: '🥬' },
];
