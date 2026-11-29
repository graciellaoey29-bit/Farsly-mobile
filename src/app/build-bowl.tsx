import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Image,
  Alert,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/Button';
import { useCart } from '@/context/CartContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Direct static asset imports matching exact filenames in assets/images/
const INGREDIENT_ASSETS = {
  // Bases
  sushiRice: require('../../assets/images/sushi-rice.JPG'),
  brownRice: require('../../assets/images/brown-rice.png'),
  mixedGreens: require('../../assets/images/mixed-green.JPG'),

  // Proteins
  salmon: require('../../assets/images/salmon.JPG'),
  chicken: require('../../assets/images/chicken.JPG'),
  tofu: require('../../assets/images/tofu.JPG'),
  tuna: require('../../assets/images/tuna.JPG'),

  // Vegetables
  cucumber: require('../../assets/images/cucumber.JPG'),
  carrot: require('../../assets/images/carrot.JPG'),
  avocado: require('../../assets/images/avocado.JPG'),
  edamame: require('../../assets/images/edamame.JPG'),

  // Toppings
  sesameSeeds: require('../../assets/images/sesame-seed.JPG'),
  seaweed: require('../../assets/images/seaweed.JPG'),

  // Dressings
  ponzu: require('../../assets/images/ponzu-sauce.JPG'),
  sesameDressing: require('../../assets/images/sesame-seed-sauce.JPG'),
  spicyMayo: require('../../assets/images/spicy-mayo.JPG'),

  // Bowl
  emptyBowl: require('../../assets/images/bowl-empty.png'),
};

interface IngredientOption {
  id: string;
  name: string;
  calories: string;
  price: number;
  image: any;
  tag: string;
}

const BASES: IngredientOption[] = [
  {
    id: 'sushi-rice',
    name: 'White Sushi Rice',
    calories: '180 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.sushiRice,
    tag: 'Fluffy & Seasoned',
  },
  {
    id: 'brown-rice',
    name: 'Steamed Brown Rice',
    calories: '160 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.brownRice,
    tag: 'Whole Grain',
  },
  {
    id: 'mixed-greens',
    name: 'Mixed Garden Greens',
    calories: '40 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.mixedGreens,
    tag: 'Light & Crisp',
  },
];

const PROTEINS: IngredientOption[] = [
  {
    id: 'salmon',
    name: 'Fresh Salmon',
    calories: '220 kcal',
    price: 4.0,
    image: INGREDIENT_ASSETS.salmon,
    tag: 'Wild-Caught',
  },
  {
    id: 'chicken',
    name: 'Grilled Chicken',
    calories: '190 kcal',
    price: 3.0,
    image: INGREDIENT_ASSETS.chicken,
    tag: 'Free-Range',
  },
  {
    id: 'tofu',
    name: 'Crispy Organic Tofu',
    calories: '120 kcal',
    price: 2.0,
    image: INGREDIENT_ASSETS.tofu,
    tag: 'Plant-Based',
  },
  {
    id: 'tuna',
    name: 'Fresh Tuna',
    calories: '140 kcal',
    price: 3.0,
    image: INGREDIENT_ASSETS.tuna,
    tag: 'Ahi Grade',
  },
];

const VEGETABLES: IngredientOption[] = [
  {
    id: 'cucumber',
    name: 'Crisp Cucumber',
    calories: '20 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.cucumber,
    tag: 'Farm Fresh',
  },
  {
    id: 'carrot',
    name: 'Shredded Carrots',
    calories: '25 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.carrot,
    tag: 'Sweet & Crisp',
  },
  {
    id: 'avocado',
    name: 'Hass Avocado',
    calories: '80 kcal',
    price: 1.5,
    image: INGREDIENT_ASSETS.avocado,
    tag: 'Creamy',
  },
  {
    id: 'edamame',
    name: 'Steamed Edamame',
    calories: '45 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.edamame,
    tag: 'Protein Rich',
  },
];

const TOPPINGS: IngredientOption[] = [
  {
    id: 'sesame-seeds',
    name: 'Sesame Seeds',
    calories: '20 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.sesameSeeds,
    tag: 'Nutty & Toasted',
  },
  {
    id: 'seaweed',
    name: 'Roasted Seaweed',
    calories: '10 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.seaweed,
    tag: 'Savory Nori',
  },
];

const DRESSINGS: IngredientOption[] = [
  {
    id: 'ponzu',
    name: 'House Citrus Ponzu',
    calories: '35 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.ponzu,
    tag: 'Citrus Soy',
  },
  {
    id: 'sesame-dressing',
    name: 'Sesame Dressing',
    calories: '65 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.sesameDressing,
    tag: 'Rich & Creamy',
  },
  {
    id: 'spicy-mayo',
    name: 'Spicy Sriracha Mayo',
    calories: '80 kcal',
    price: 0,
    image: INGREDIENT_ASSETS.spicyMayo,
    tag: 'Mild Kick',
  },
];

const BASE_BOWL_PRICE = 12.0;

const STEPS = [
  {
    step: 1,
    title: '1. Choose your Grains or Greens',
    subtitle: 'Select 1 base to anchor your bowl.',
    shortName: 'Base',
    options: BASES,
    multi: false,
    max: 1,
  },
  {
    step: 2,
    title: '2. Choose Your Protein',
    subtitle: 'Pick your favorite source of protein.',
    shortName: 'Protein',
    options: PROTEINS,
    multi: false,
    max: 1,
  },
  {
    step: 3,
    title: '3. Choose your Vegetables',
    subtitle: 'Select up to 4 garden additions.',
    shortName: 'Veggies',
    options: VEGETABLES,
    multi: true,
    max: 4,
  },
  {
    step: 4,
    title: '4. Choose your Toppings',
    subtitle: 'Select up to 2 crisp textures.',
    shortName: 'Toppings',
    options: TOPPINGS,
    multi: true,
    max: 2,
  },
  {
    step: 5,
    title: '5. Choose your Dressing',
    subtitle: 'Select 1 house-made glaze or dressing.',
    shortName: 'Dressing',
    options: DRESSINGS,
    multi: false,
    max: 1,
  },
];

export default function BuildBowlScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { addItem } = useCart();
  const carouselRef = useRef<any>(null);

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedBase, setSelectedBase] = useState<string>('sushi-rice');
  const [selectedProtein, setSelectedProtein] = useState<string>('salmon');
  const [selectedVegs, setSelectedVegs] = useState<string[]>(['cucumber', 'avocado', 'edamame']);
  const [selectedToppings, setSelectedToppings] = useState<string[]>(['sesame-seeds']);
  const [selectedDressing, setSelectedDressing] = useState<string>('ponzu');
  const [quantity, setQuantity] = useState(1);
  const [isFinished, setIsFinished] = useState(false);

  // Dynamic price calculation
  const baseObj = BASES.find((b) => b.id === selectedBase);
  const proteinObj = PROTEINS.find((p) => p.id === selectedProtein);
  const dressingObj = DRESSINGS.find((d) => d.id === selectedDressing);

  const vegsExtra = selectedVegs.reduce((sum, vid) => {
    const item = VEGETABLES.find((v) => v.id === vid);
    return sum + (item?.price || 0);
  }, 0);

  const toppingsExtra = selectedToppings.reduce((sum, tid) => {
    const item = TOPPINGS.find((t) => t.id === tid);
    return sum + (item?.price || 0);
  }, 0);

  const unitPrice =
    BASE_BOWL_PRICE +
    (baseObj?.price || 0) +
    (proteinObj?.price || 0) +
    vegsExtra +
    toppingsExtra +
    (dressingObj?.price || 0);

  const finalOrderPrice = unitPrice * quantity;
  const formattedUnitPrice = `$${unitPrice.toFixed(2)}`;
  const formattedFinalPrice = `$${finalOrderPrice.toFixed(2)}`;

  // Multi-select vegetable handler
  const handleToggleVeg = (id: string) => {
    if (selectedVegs.includes(id)) {
      if (selectedVegs.length === 1) {
        Alert.alert('Selection Required', 'Please keep at least 1 vegetable selected.');
        return;
      }
      setSelectedVegs((prev) => prev.filter((v) => v !== id));
    } else {
      if (selectedVegs.length >= 4) {
        Alert.alert('Maximum Reached', 'You can select up to 4 garden additions.');
        return;
      }
      setSelectedVegs((prev) => [...prev, id]);
    }
  };

  // Multi-select toppings handler
  const handleToggleTopping = (id: string) => {
    if (selectedToppings.includes(id)) {
      setSelectedToppings((prev) => prev.filter((t) => t !== id));
    } else {
      if (selectedToppings.length >= 2) {
        Alert.alert('Maximum Reached', 'You can select up to 2 crisp toppings.');
        return;
      }
      setSelectedToppings((prev) => [...prev, id]);
    }
  };

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
      carouselRef.current?.scrollTo({ x: 0, animated: false });
    } else {
      setIsFinished(true);
    }
  };

  const handlePrev = () => {
    if (isFinished) {
      setIsFinished(false);
      setCurrentStep(5);
    } else if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      carouselRef.current?.scrollTo({ x: 0, animated: false });
    } else {
      router.back();
    }
  };

  const handleAddToCart = () => {
    const customIngredientNames = [
      baseObj?.name || 'White Sushi Rice',
      proteinObj?.name || 'Fresh Salmon',
      ...selectedVegs.map((v) => VEGETABLES.find((veg) => veg.id === v)?.name || v),
      ...selectedToppings.map((t) => TOPPINGS.find((top) => top.id === t)?.name || t),
      dressingObj?.name || 'House Ponzu',
    ];

    let backendMenuItemId = 'salmon-signature';
    if (selectedProtein === 'chicken') backendMenuItemId = 'teriyaki-chicken';
    else if (selectedProtein === 'tofu') backendMenuItemId = 'earth-bowl';

    addItem({
      menuItemId: backendMenuItemId,
      name: `Custom Bowl (${proteinObj?.name || 'Crafted'})`,
      price: unitPrice,
      priceFormatted: formattedUnitPrice,
      quantity,
      image: null,
      customIngredients: customIngredientNames,
    });

    Alert.alert(
      'Custom Bowl Added! 🥗',
      `Your custom ${proteinObj?.name || 'nourishing'} bowl has been added to your bag.`,
      [
        { text: 'Build Another', onPress: () => setIsFinished(false) },
        { text: 'Go to Bag', onPress: () => router.push('/cart') },
      ],
    );
  };

  const activeStepConfig = STEPS[currentStep - 1];
  const bowlDimension = Math.min(Math.round(width * 0.62), 250);

  return (
    <View style={styles.container}>
      <PageHeader
        title={isFinished ? 'Your Custom Bowl' : 'Build Your Bowl'}
        onBack={handlePrev}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* STEP PROGRESS PILLS */}
        <View style={styles.stepChipsContainer}>
          {STEPS.map((s) => {
            const isCompleted = s.step < currentStep || isFinished;
            const isCurrent = s.step === currentStep && !isFinished;

            return (
              <Pressable
                key={s.step}
                onPress={() => {
                  setIsFinished(false);
                  setCurrentStep(s.step);
                  carouselRef.current?.scrollTo({ x: 0, animated: false });
                }}
                style={[
                  styles.stepChip,
                  isCurrent && styles.stepChipCurrent,
                  isCompleted && styles.stepChipCompleted,
                ]}
              >
                {isCompleted && !isCurrent ? (
                  <Feather
                    name="check"
                    size={11}
                    color={Colors.primary}
                    style={{ marginRight: 3 }}
                  />
                ) : null}
                <Text
                  style={[
                    styles.stepChipText,
                    isCurrent && styles.stepChipTextCurrent,
                    isCompleted && styles.stepChipTextCompleted,
                  ]}
                >
                  {s.shortName}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {!isFinished ? (
          <>
            {/* Step Heading */}
            <View style={styles.stepHeader}>
              <Text style={styles.stepTitle}>{activeStepConfig.title}</Text>
              <Text style={styles.stepSubtitle}>{activeStepConfig.subtitle}</Text>
            </View>

            {/* CENTER EMPTY CERAMIC BOWL */}
            <View style={styles.bowlSection}>
              <View
                style={[
                  styles.bowlContainer,
                  { width: bowlDimension, height: bowlDimension },
                ]}
              >
                <Image
                  source={INGREDIENT_ASSETS.emptyBowl}
                  style={styles.bowlImage}
                  resizeMode="contain"
                />
              </View>

              {/* Clean Selection Summary Badge */}
              <View style={[styles.selectionPill, Shadows.soft]}>
                <Feather name="layers" size={13} color={Colors.primary} />
                <Text style={styles.selectionPillText} numberOfLines={1}>
                  {baseObj?.name || 'Base'} • {proteinObj?.name || 'Protein'} •{' '}
                  {selectedVegs.length} Veggies • {selectedToppings.length} Toppings
                </Text>
              </View>
            </View>

            {/* HORIZONTAL INGREDIENT CAROUSEL */}
            <View style={styles.carouselSection}>
              <View style={styles.carouselHeaderRow}>
                <View>
                  <Text style={styles.carouselHeaderLabel}>Available Ingredients</Text>
                  <Text style={styles.carouselSubLabel}>
                    {activeStepConfig.multi
                      ? `Select up to ${activeStepConfig.max} (Selected: ${
                          activeStepConfig.step === 3
                            ? selectedVegs.length
                            : selectedToppings.length
                        })`
                      : 'Tap to select'}
                  </Text>
                </View>
              </View>

              <ScrollView
                ref={carouselRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carouselScrollContent}
              >
                {activeStepConfig.options.map((option) => {
                  let isSelected = false;
                  if (currentStep === 1) isSelected = selectedBase === option.id;
                  else if (currentStep === 2) isSelected = selectedProtein === option.id;
                  else if (currentStep === 3) isSelected = selectedVegs.includes(option.id);
                  else if (currentStep === 4) isSelected = selectedToppings.includes(option.id);
                  else if (currentStep === 5) isSelected = selectedDressing === option.id;

                  const handleSelectOption = () => {
                    if (currentStep === 1) setSelectedBase(option.id);
                    else if (currentStep === 2) setSelectedProtein(option.id);
                    else if (currentStep === 3) handleToggleVeg(option.id);
                    else if (currentStep === 4) handleToggleTopping(option.id);
                    else if (currentStep === 5) setSelectedDressing(option.id);
                  };

                  return (
                    <Pressable
                      key={option.id}
                      onPress={handleSelectOption}
                      style={({ pressed }) => [
                        styles.ingredientCard,
                        isSelected && styles.ingredientCardSelected,
                        Shadows.soft,
                        pressed && styles.ingredientCardPressed,
                      ]}
                    >
                      {/* Ingredient Photo */}
                      <View style={styles.ingredientImageWrapper}>
                        <Image
                          source={option.image}
                          style={styles.ingredientImg}
                          resizeMode="cover"
                        />
                        {isSelected && (
                          <View style={styles.selectedCheckOverlay}>
                            <Feather name="check" size={13} color={Colors.white} />
                          </View>
                        )}
                      </View>

                      {/* Ingredient Info */}
                      <View style={styles.ingredientInfo}>
                        <Text style={styles.ingredientCardName} numberOfLines={1}>
                          {option.name}
                        </Text>
                        <Text style={styles.ingredientCardCals}>{option.calories}</Text>
                      </View>

                      {/* Card Footer: Price & Selection Pill */}
                      <View style={styles.ingredientCardFooter}>
                        <Text
                          style={[
                            styles.ingredientPriceTag,
                            isSelected && styles.ingredientPriceTagSelected,
                          ]}
                        >
                          {option.price > 0 ? `+$${option.price.toFixed(2)}` : 'Included'}
                        </Text>
                        <View
                          style={[
                            styles.cardStatePill,
                            isSelected && styles.cardStatePillSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.cardStateText,
                              isSelected && styles.cardStateTextSelected,
                            ]}
                          >
                            {isSelected ? 'Selected' : '+ Add'}
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </>
        ) : (
          /* FINAL BOWL SUMMARY VIEW */
          <View style={styles.finalSummaryContainer}>
            <View style={[styles.finalHeroCard, Shadows.card]}>
              <Image
                source={proteinObj?.image || INGREDIENT_ASSETS.salmon}
                style={styles.finalHeroImg}
                resizeMode="cover"
              />
              <View style={styles.finalHeroOverlay} />
              <View style={styles.finalHeroContent}>
                <Text style={styles.finalHeroBadge}>CHEF CRAFTED BOWL</Text>
                <Text style={styles.finalHeroTitle}>
                  {proteinObj?.name ? `${proteinObj.name} Bowl` : 'Your Custom Bowl'}
                </Text>
                <Text style={styles.finalHeroPrice}>{formattedUnitPrice} each</Text>
              </View>
            </View>

            {/* Selected Components Breakdown Card */}
            <View style={[styles.breakdownCard, Shadows.soft]}>
              <Text style={styles.breakdownTitle}>Bowl Composition</Text>

              {/* Base */}
              <View style={styles.breakdownRow}>
                <View style={styles.breakdownLabelGroup}>
                  <Text style={styles.breakdownCategory}>1. Grains & Greens</Text>
                  <Text style={styles.breakdownItemName}>{baseObj?.name}</Text>
                </View>
                <Text style={styles.breakdownPrice}>
                  {baseObj?.price ? `+$${baseObj.price.toFixed(2)}` : 'Included'}
                </Text>
              </View>

              <View style={styles.breakdownDivider} />

              {/* Protein */}
              <View style={styles.breakdownRow}>
                <View style={styles.breakdownLabelGroup}>
                  <Text style={styles.breakdownCategory}>2. Protein Choice</Text>
                  <Text style={styles.breakdownItemName}>{proteinObj?.name}</Text>
                </View>
                <Text style={styles.breakdownPrice}>
                  +${(proteinObj?.price || 0).toFixed(2)}
                </Text>
              </View>

              <View style={styles.breakdownDivider} />

              {/* Veggies */}
              <View style={styles.breakdownRow}>
                <View style={styles.breakdownLabelGroup}>
                  <Text style={styles.breakdownCategory}>
                    3. Farm Vegetables ({selectedVegs.length})
                  </Text>
                  <Text style={styles.breakdownItemName}>
                    {selectedVegs
                      .map((vid) => VEGETABLES.find((v) => v.id === vid)?.name)
                      .filter(Boolean)
                      .join(', ')}
                  </Text>
                </View>
                <Text style={styles.breakdownPrice}>
                  {vegsExtra > 0 ? `+$${vegsExtra.toFixed(2)}` : 'Included'}
                </Text>
              </View>

              <View style={styles.breakdownDivider} />

              {/* Toppings */}
              <View style={styles.breakdownRow}>
                <View style={styles.breakdownLabelGroup}>
                  <Text style={styles.breakdownCategory}>
                    4. Crisp Toppings ({selectedToppings.length})
                  </Text>
                  <Text style={styles.breakdownItemName}>
                    {selectedToppings
                      .map((tid) => TOPPINGS.find((t) => t.id === tid)?.name)
                      .filter(Boolean)
                      .join(', ')}
                  </Text>
                </View>
                <Text style={styles.breakdownPrice}>
                  {toppingsExtra > 0 ? `+$${toppingsExtra.toFixed(2)}` : 'Included'}
                </Text>
              </View>

              <View style={styles.breakdownDivider} />

              {/* Dressing */}
              <View style={styles.breakdownRow}>
                <View style={styles.breakdownLabelGroup}>
                  <Text style={styles.breakdownCategory}>5. Dressing</Text>
                  <Text style={styles.breakdownItemName}>{dressingObj?.name}</Text>
                </View>
                <Text style={styles.breakdownPrice}>Included</Text>
              </View>
            </View>

            {/* Quantity Selector Card */}
            <View style={[styles.qtyCard, Shadows.soft]}>
              <Text style={styles.qtyCardTitle}>How many bowls?</Text>
              <View style={styles.qtySelector}>
                <Pressable
                  onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={styles.qtyBtn}
                  hitSlop={6}
                >
                  <Feather name="minus" size={16} color={Colors.primary} />
                </Pressable>
                <Text style={styles.qtyVal}>{quantity}</Text>
                <Pressable
                  onPress={() => setQuantity((q) => q + 1)}
                  style={styles.qtyBtn}
                  hitSlop={6}
                >
                  <Feather name="plus" size={16} color={Colors.primary} />
                </Pressable>
              </View>
            </View>
          </View>
        )}

        {/* Dynamic bottom spacer to prevent bottom bar from overlapping content */}
        <View style={{ height: 110 + Math.max(insets.bottom, 12) }} />
      </ScrollView>

      {/* FIXED BOTTOM NAVIGATION BAR */}
      <View
        style={[
          styles.bottomBar,
          Shadows.floating,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <View style={styles.bottomPriceGroup}>
          <Text style={styles.bottomPriceLabel}>
            {isFinished ? 'Total Amount' : 'Current Total'}
          </Text>
          <Text style={styles.bottomPriceValue}>
            {isFinished ? formattedFinalPrice : formattedUnitPrice}
          </Text>
        </View>

        {!isFinished ? (
          <View style={styles.bottomActionsGroup}>
            {currentStep > 1 && (
              <Pressable onPress={handlePrev} style={styles.backStepCircle} hitSlop={6}>
                <Feather name="arrow-left" size={18} color={Colors.primary} />
              </Pressable>
            )}
            <Button
              title={currentStep === 5 ? 'Review Bowl' : 'Next Step'}
              onPress={handleNext}
              variant="primary"
              size="md"
              icon={
                <Feather
                  name={currentStep === 5 ? 'check' : 'arrow-right'}
                  size={16}
                  color={Colors.white}
                />
              }
              style={styles.nextBtn}
            />
          </View>
        ) : (
          <Button
            title={`Add to Bag • ${formattedFinalPrice}`}
            onPress={handleAddToCart}
            variant="primary"
            size="lg"
            icon={<Feather name="shopping-bag" size={18} color={Colors.white} />}
            style={styles.addToBagBtn}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingTop: Spacing.sm,
  },

  // Step Progress Chips
  stepChipsContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: 8,
    marginBottom: Spacing.md,
  },
  stepChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepChipCurrent: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepChipCompleted: {
    backgroundColor: Colors.beige,
    borderColor: Colors.borderLight,
  },
  stepChipText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 11,
    color: Colors.secondary,
  },
  stepChipTextCurrent: {
    color: Colors.white,
    fontFamily: Fonts.bodyBold,
  },
  stepChipTextCompleted: {
    color: Colors.primary,
    fontFamily: Fonts.bodySemiBold,
  },

  // Step Heading
  stepHeader: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xs,
  },
  stepTitle: {
    fontFamily: Fonts.heading,
    fontSize: 20,
    color: Colors.primary,
  },
  stepSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
  },

  // Center Empty Ceramic Bowl Section
  bowlSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.sm,
  },
  bowlContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bowlImage: {
    width: '100%',
    height: '100%',
  },
  selectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginTop: Spacing.sm,
  },
  selectionPillText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
    color: Colors.primary,
  },

  // Carousel Section
  carouselSection: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  carouselHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  carouselHeaderLabel: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  carouselSubLabel: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  carouselScrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: 12,
    paddingVertical: Spacing.xs,
  },

  // Ingredient Card
  ingredientCard: {
    width: 148,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: 10,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  ingredientCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#FAF7F2',
  },
  ingredientCardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  ingredientImageWrapper: {
    width: '100%',
    height: 100,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.beige,
  },
  ingredientImg: {
    width: '100%',
    height: '100%',
  },
  selectedCheckOverlay: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  ingredientInfo: {
    marginTop: 8,
  },
  ingredientCardName: {
    fontFamily: Fonts.headingMedium,
    fontSize: 13,
    color: Colors.primary,
  },
  ingredientCardCals: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 2,
  },
  ingredientCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.borderLight,
  },
  ingredientPriceTag: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
    color: Colors.secondary,
  },
  ingredientPriceTagSelected: {
    color: Colors.primary,
    fontFamily: Fonts.bodyBold,
  },
  cardStatePill: {
    backgroundColor: Colors.beige,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
  },
  cardStatePillSelected: {
    backgroundColor: Colors.primary,
  },
  cardStateText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 10,
    color: Colors.primary,
  },
  cardStateTextSelected: {
    color: Colors.white,
  },

  // Final Summary Styles
  finalSummaryContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
  },
  finalHeroCard: {
    height: 170,
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.primary,
    marginBottom: Spacing.md,
  },
  finalHeroImg: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  finalHeroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(32, 55, 47, 0.65)',
  },
  finalHeroContent: {
    padding: Spacing.lg,
    justifyContent: 'flex-end',
    height: '100%',
  },
  finalHeroBadge: {
    fontFamily: Fonts.bodyBold,
    fontSize: 9,
    color: Colors.coral,
    letterSpacing: 1.2,
  },
  finalHeroTitle: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: Colors.white,
    marginTop: 2,
  },
  finalHeroPrice: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    color: Colors.white,
    marginTop: 2,
  },
  breakdownCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  breakdownTitle: {
    fontFamily: Fonts.heading,
    fontSize: 17,
    color: Colors.primary,
    marginBottom: Spacing.md,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  breakdownLabelGroup: {
    flex: 1,
    marginRight: 8,
  },
  breakdownCategory: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.secondary,
  },
  breakdownItemName: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.primary,
    marginTop: 2,
  },
  breakdownPrice: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  breakdownDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.sm,
  },
  qtyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  qtyCardTitle: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
  },
  qtySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.beige,
    borderRadius: BorderRadius.pill,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyVal: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.primary,
    minWidth: 26,
    textAlign: 'center',
  },

  // Bottom Fixed Bar
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  bottomPriceGroup: {
    marginRight: Spacing.md,
  },
  bottomPriceLabel: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
  },
  bottomPriceValue: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: Colors.coral,
  },
  bottomActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backStepCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: {
    minWidth: 130,
  },
  addToBagBtn: {
    flex: 1,
  },
});
