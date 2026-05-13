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
  { commonName: 'Tomato', scientificName: 'Solanum lycopersicum', category: 'vegetable', daysToMaturity: 75, harvestFrequencyDays: null, spacingCm: 60, description: 'Warm-season fruit grown as vegetable.', emoji: '🍅', illustrationSlug: null },
  { commonName: 'Cherry Tomato', scientificName: 'Solanum lycopersicum var. cerasiforme', category: 'vegetable', daysToMaturity: 65, harvestFrequencyDays: 4, spacingCm: 45, description: 'Small, prolific tomato variety.', emoji: '🍅', illustrationSlug: null },
  { commonName: 'Zucchini', scientificName: 'Cucurbita pepo', category: 'vegetable', daysToMaturity: 50, harvestFrequencyDays: 3, spacingCm: 90, description: 'Prolific summer squash.', emoji: '🥒', illustrationSlug: null },
  { commonName: 'Cucumber', scientificName: 'Cucumis sativus', category: 'vegetable', daysToMaturity: 55, harvestFrequencyDays: 3, spacingCm: 30, description: 'Cool, crisp summer vegetable.', emoji: '🥒', illustrationSlug: null },
  { commonName: 'Bell Pepper', scientificName: 'Capsicum annuum', category: 'vegetable', daysToMaturity: 80, harvestFrequencyDays: 7, spacingCm: 45, description: 'Sweet pepper in red, yellow, or green.', emoji: '🫑', illustrationSlug: null },
  { commonName: 'Hot Pepper', scientificName: 'Capsicum annuum', category: 'vegetable', daysToMaturity: 75, harvestFrequencyDays: 7, spacingCm: 45, description: 'Spicy pepper varieties.', emoji: '🌶️', illustrationSlug: null },
  { commonName: 'Lettuce', scientificName: 'Lactuca sativa', category: 'vegetable', daysToMaturity: 45, harvestFrequencyDays: 10, spacingCm: 20, description: 'Cool-season leafy green.', emoji: '🥬', illustrationSlug: null },
  { commonName: 'Spinach', scientificName: 'Spinacia oleracea', category: 'vegetable', daysToMaturity: 40, harvestFrequencyDays: 10, spacingCm: 15, description: 'Nutritious cool-season green.', emoji: '🥬', illustrationSlug: null },
  { commonName: 'Kale', scientificName: 'Brassica oleracea var. sabellica', category: 'vegetable', daysToMaturity: 55, harvestFrequencyDays: 7, spacingCm: 45, description: 'Hardy leafy green, frost tolerant.', emoji: '🥬', illustrationSlug: null },
  { commonName: 'Swiss Chard', scientificName: 'Beta vulgaris subsp. vulgaris', category: 'vegetable', daysToMaturity: 50, harvestFrequencyDays: 7, spacingCm: 30, description: 'Colorful leafy green.', emoji: '🥬', illustrationSlug: null },
  { commonName: 'Broccoli', scientificName: 'Brassica oleracea var. italica', category: 'vegetable', daysToMaturity: 80, harvestFrequencyDays: 21, spacingCm: 45, description: 'Cool-season brassica.', emoji: '🥦', illustrationSlug: null },
  { commonName: 'Cauliflower', scientificName: 'Brassica oleracea var. botrytis', category: 'vegetable', daysToMaturity: 85, harvestFrequencyDays: null, spacingCm: 60, description: 'White-headed brassica.', emoji: '🥦', illustrationSlug: null },
  { commonName: 'Cabbage', scientificName: 'Brassica oleracea var. capitata', category: 'vegetable', daysToMaturity: 90, harvestFrequencyDays: null, spacingCm: 45, description: 'Dense-headed brassica.', emoji: '🥬', illustrationSlug: null },
  { commonName: 'Carrot', scientificName: 'Daucus carota subsp. sativus', category: 'vegetable', daysToMaturity: 70, harvestFrequencyDays: null, spacingCm: 8, description: 'Root vegetable, needs deep loose soil.', emoji: '🥕', illustrationSlug: null },
  { commonName: 'Beet', scientificName: 'Beta vulgaris', category: 'vegetable', daysToMaturity: 55, harvestFrequencyDays: null, spacingCm: 10, description: 'Root and leaf both edible.', emoji: '🟣', illustrationSlug: null },
  { commonName: 'Radish', scientificName: 'Raphanus sativus', category: 'vegetable', daysToMaturity: 25, harvestFrequencyDays: null, spacingCm: 5, description: 'Fast-maturing root, great for gaps.', emoji: '🔴', illustrationSlug: null },
  { commonName: 'Garlic', scientificName: 'Allium sativum', category: 'vegetable', daysToMaturity: 240, harvestFrequencyDays: null, spacingCm: 15, description: 'Plant in fall, harvest next summer.', emoji: '🧄', illustrationSlug: null },
  { commonName: 'Onion', scientificName: 'Allium cepa', category: 'vegetable', daysToMaturity: 100, harvestFrequencyDays: null, spacingCm: 10, description: 'Essential bulb vegetable.', emoji: '🧅', illustrationSlug: null },
  { commonName: 'Potato', scientificName: 'Solanum tuberosum', category: 'vegetable', daysToMaturity: 90, harvestFrequencyDays: null, spacingCm: 30, description: 'Staple tuber crop.', emoji: '🥔', illustrationSlug: null },
  { commonName: 'Sweet Potato', scientificName: 'Ipomoea batatas', category: 'vegetable', daysToMaturity: 110, harvestFrequencyDays: null, spacingCm: 30, description: 'Warm-season tuber.', emoji: '🍠', illustrationSlug: null },
  { commonName: 'Corn', scientificName: 'Zea mays', category: 'vegetable', daysToMaturity: 80, harvestFrequencyDays: null, spacingCm: 30, description: 'Plant in blocks for pollination.', emoji: '🌽', illustrationSlug: null },
  { commonName: 'Bean (Bush)', scientificName: 'Phaseolus vulgaris', category: 'vegetable', daysToMaturity: 55, harvestFrequencyDays: 4, spacingCm: 10, description: 'Compact bean, no trellis needed.', emoji: '🫘', illustrationSlug: null },
  { commonName: 'Bean (Pole)', scientificName: 'Phaseolus vulgaris', category: 'vegetable', daysToMaturity: 65, harvestFrequencyDays: 4, spacingCm: 15, description: 'Climbing bean, needs support.', emoji: '🫘', illustrationSlug: null },
  { commonName: 'Pea (Snap)', scientificName: 'Pisum sativum var. macrocarpon', category: 'vegetable', daysToMaturity: 60, harvestFrequencyDays: 5, spacingCm: 8, description: 'Eat pod and pea together.', emoji: '🫛', illustrationSlug: null },
  { commonName: 'Eggplant', scientificName: 'Solanum melongena', category: 'vegetable', daysToMaturity: 80, harvestFrequencyDays: 7, spacingCm: 60, description: 'Warm-season Mediterranean staple.', emoji: '🍆', illustrationSlug: null },
  { commonName: 'Squash (Butternut)', scientificName: 'Cucurbita moschata', category: 'vegetable', daysToMaturity: 110, harvestFrequencyDays: null, spacingCm: 90, description: 'Long-keeping winter squash.', emoji: '🎃', illustrationSlug: null },
  { commonName: 'Pumpkin', scientificName: 'Cucurbita pepo', category: 'vegetable', daysToMaturity: 100, harvestFrequencyDays: null, spacingCm: 120, description: 'Large sprawling vine.', emoji: '🎃', illustrationSlug: null },
  { commonName: 'Watermelon', scientificName: 'Citrullus lanatus', category: 'fruit', daysToMaturity: 85, harvestFrequencyDays: null, spacingCm: 120, description: 'Large warm-season fruit.', emoji: '🍉', illustrationSlug: null },
  { commonName: 'Strawberry', scientificName: 'Fragaria × ananassa', category: 'fruit', daysToMaturity: null, harvestFrequencyDays: 3, spacingCm: 30, description: 'Perennial, produces runners.', emoji: '🍓', illustrationSlug: null },
  { commonName: 'Basil', scientificName: 'Ocimum basilicum', category: 'herb', daysToMaturity: 30, harvestFrequencyDays: 5, spacingCm: 20, description: 'Warm-season aromatic herb.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Parsley', scientificName: 'Petroselinum crispum', category: 'herb', daysToMaturity: 70, harvestFrequencyDays: 10, spacingCm: 20, description: 'Biennial herb, slow to germinate.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Cilantro', scientificName: 'Coriandrum sativum', category: 'herb', daysToMaturity: 50, harvestFrequencyDays: 10, spacingCm: 15, description: 'Bolt-prone, succession plant.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Dill', scientificName: 'Anethum graveolens', category: 'herb', daysToMaturity: 40, harvestFrequencyDays: 10, spacingCm: 20, description: 'Feathery herb, self-seeds readily.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Chives', scientificName: 'Allium schoenoprasum', category: 'herb', daysToMaturity: 60, harvestFrequencyDays: 7, spacingCm: 20, description: 'Perennial allium herb.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Oregano', scientificName: 'Origanum vulgare', category: 'herb', daysToMaturity: 80, harvestFrequencyDays: 10, spacingCm: 30, description: 'Hardy perennial Mediterranean herb.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Thyme', scientificName: 'Thymus vulgaris', category: 'herb', daysToMaturity: 90, harvestFrequencyDays: 14, spacingCm: 20, description: 'Woody perennial herb.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Rosemary', scientificName: 'Salvia rosmarinus', category: 'herb', daysToMaturity: null, harvestFrequencyDays: 14, spacingCm: 60, description: 'Perennial shrub herb.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Mint', scientificName: 'Mentha spp.', category: 'herb', daysToMaturity: null, harvestFrequencyDays: 7, spacingCm: 30, description: 'Vigorous perennial — contain in pots.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Lavender', scientificName: 'Lavandula angustifolia', category: 'herb', daysToMaturity: null, harvestFrequencyDays: null, spacingCm: 45, description: 'Perennial, attracts pollinators.', emoji: '💜', illustrationSlug: null },
  { commonName: 'Sage', scientificName: 'Salvia officinalis', category: 'herb', daysToMaturity: null, harvestFrequencyDays: 14, spacingCm: 45, description: 'Perennial, silvery leaves.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Tarragon', scientificName: 'Artemisia dracunculus', category: 'herb', daysToMaturity: null, harvestFrequencyDays: null, spacingCm: 45, description: 'Anise-flavored perennial herb.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Fennel', scientificName: 'Foeniculum vulgare', category: 'herb', daysToMaturity: 65, harvestFrequencyDays: null, spacingCm: 45, description: 'Keep away from most vegetables.', emoji: '🌿', illustrationSlug: null },
  { commonName: 'Sunflower', scientificName: 'Helianthus annuus', category: 'flower', daysToMaturity: 80, harvestFrequencyDays: null, spacingCm: 30, description: 'Tall pollinator attractor.', emoji: '🌻', illustrationSlug: null },
  { commonName: 'Marigold', scientificName: 'Tagetes spp.', category: 'flower', daysToMaturity: 50, harvestFrequencyDays: null, spacingCm: 20, description: 'Pest deterrent companion plant.', emoji: '🌼', illustrationSlug: null },
  { commonName: 'Nasturtium', scientificName: 'Tropaeolum majus', category: 'flower', daysToMaturity: 55, harvestFrequencyDays: null, spacingCm: 25, description: 'Edible flowers, deters aphids.', emoji: '🌺', illustrationSlug: null },
  { commonName: 'Borage', scientificName: 'Borago officinalis', category: 'flower', daysToMaturity: 50, harvestFrequencyDays: null, spacingCm: 30, description: 'Edible blue flowers, bee magnet.', emoji: '🔵', illustrationSlug: null },
  { commonName: 'Blueberry', scientificName: 'Vaccinium corymbosum', category: 'fruit', daysToMaturity: null, harvestFrequencyDays: 5, spacingCm: 150, description: 'Perennial shrub, needs acidic soil.', emoji: '🫐', illustrationSlug: null },
  { commonName: 'Raspberry', scientificName: 'Rubus idaeus', category: 'fruit', daysToMaturity: null, harvestFrequencyDays: 3, spacingCm: 60, description: 'Perennial canes, summer or fall bearing.', emoji: '🍓', illustrationSlug: null },
  { commonName: 'Leek', scientificName: 'Allium ampeloprasum', category: 'vegetable', daysToMaturity: 120, harvestFrequencyDays: null, spacingCm: 15, description: 'Long-season allium, mild flavor.', emoji: '🧅', illustrationSlug: null },
  { commonName: 'Arugula', scientificName: 'Eruca vesicaria', category: 'vegetable', daysToMaturity: 30, harvestFrequencyDays: 7, spacingCm: 15, description: 'Fast-growing peppery salad green.', emoji: '🥬', illustrationSlug: null },
];
