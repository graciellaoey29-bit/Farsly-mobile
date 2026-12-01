import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { apiAskFarrel } from '@/services/api';
import { useCart } from '@/context/CartContext';
import { getFoodImage } from '@/utils/imageHelper';
import { loadDietaryPreferences } from '@/utils/preferencesStorage';
import type { FarrelRecommendation, PromoCodeInfo, MenuItem } from '@/types';

const FLAVORS = [
  { id: 'fresh', label: 'Fresh' },
  { id: 'savory', label: 'Savory' },
  { id: 'spicy', label: 'Spicy' },
  { id: 'sweet', label: 'Sweet' },
];

const ACTIVITIES = [
  { id: 'post-workout', label: 'Post-Workout' },
  { id: 'work-study', label: 'Work / Study' },
  { id: 'chill', label: 'Chill' },
  { id: 'need-energy', label: 'Need Energy' },
];

interface ChatBubble {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendations?: FarrelRecommendation[];
  promo?: PromoCodeInfo | null;
}

export default function FarrelScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const { addMenuItem, applyPromo, appliedPromo } = useCart();

  const [flavor, setFlavor] = useState('');
  const [activity, setActivity] = useState('');
  const [dietaryTags, setDietaryTags] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<ChatBubble[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm Farrel, your Farsly meal concierge. Choose a flavor or mood, tell me what you're craving, or tap Surprise Me!",
    },
  ]);

  useEffect(() => {
    loadDietaryPreferences().then((prefs) => {
      if (prefs.tags.length > 0) setDietaryTags(prefs.tags);
    });
  }, []);

  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, loading]);

  const sendQuery = async ({
    customMessage = '',
    surpriseMe = false,
  }: {
    customMessage?: string;
    surpriseMe?: boolean;
  } = {}) => {
    if (loading) return;

    const userText = surpriseMe
      ? 'Surprise me with a fresh meal!'
      : customMessage.trim() ||
        [
          flavor ? `${flavor} flavor` : '',
          activity ? `for ${activity.replace('-', ' ')}` : '',
        ]
          .filter(Boolean)
          .join(', ') ||
        'Recommend a meal for me';

    const userBubble: ChatBubble = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: userText,
    };

    const nextMessages = [...messages, userBubble];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({ role: m.role, text: m.text }));

      const data = await apiAskFarrel({
        message: customMessage.trim(),
        flavor: flavor || undefined,
        activity: activity || undefined,
        dietary: dietaryTags,
        surpriseMe,
        history: historyPayload,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          recommendations: data.recommendations || [],
          promo: data.promo || null,
        },
      ]);
    } catch (err: any) {
      console.error('[Farrel Chat] Request failed:', { status: err?.status, message: err?.message });
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text:
            err?.message ||
            'Sorry, I could not reach the kitchen menu right now. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDish = (dish: MenuItem) => {
    addMenuItem(dish, 1);
    setAddedIds((prev) => ({ ...prev, [dish.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [dish.id]: false }));
    }, 1800);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <PageHeader
        title="Ask Farrel"
        rightAction={
          <Pressable onPress={() => router.push('/cart')} hitSlop={10}>
            <Feather name="shopping-bag" size={20} color={Colors.primary} />
          </Pressable>
        }
      />

      {/* Guided Preference Chips + Surprise Me */}
      <View style={styles.controlsCard}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {FLAVORS.map((f) => {
            const active = flavor === f.id;
            return (
              <Pressable
                key={f.id}
                onPress={() => setFlavor((prev) => (prev === f.id ? '' : f.id))}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
          <View style={styles.chipDivider} />
          {ACTIVITIES.map((a) => {
            const active = activity === a.id;
            return (
              <Pressable
                key={a.id}
                onPress={() => setActivity((prev) => (prev === a.id ? '' : a.id))}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {a.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.quickActionRow}>
          <Pressable
            onPress={() => sendQuery({ surpriseMe: true })}
            disabled={loading}
            style={({ pressed }) => [
              styles.surpriseBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <Ionicons name="sparkles" size={15} color={Colors.white} />
            <Text style={styles.surpriseBtnText}>Surprise Me!</Text>
          </Pressable>

          {(flavor || activity) && (
            <Pressable
              onPress={() => sendQuery({ surpriseMe: false })}
              disabled={loading}
              style={({ pressed }) => [
                styles.matchBtn,
                pressed && { opacity: 0.9 },
              ]}
            >
              <Text style={styles.matchBtnText}>Find Match</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Conversation & Recommendations */}
      <ScrollView
        ref={scrollRef}
        style={styles.messagesScroll}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((msg) => (
          <View key={msg.id} style={styles.msgGroup}>
            <View
              style={[
                styles.bubble,
                msg.role === 'user' ? styles.userBubble : styles.assistantBubble,
                msg.role === 'assistant' && Shadows.soft,
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  msg.role === 'user' && styles.userBubbleText,
                ]}
              >
                {msg.text}
              </Text>
            </View>

            {msg.recommendations && msg.recommendations.length > 0 && (
              <View style={styles.recsWrap}>
                {msg.recommendations.map((rec) => {
                  const dish = rec.item;
                  const isAdded = Boolean(addedIds[dish.id]);
                  return (
                    <Pressable
                      key={dish.id}
                      onPress={() => router.push(`/food/${dish.id}`)}
                      style={[styles.recCard, Shadows.soft]}
                    >
                      <Image
                        source={getFoodImage(dish.image, dish.id)}
                        style={styles.recImg}
                        resizeMode="cover"
                      />
                      <View style={styles.recBody}>
                        <View style={styles.recTop}>
                          <Text style={styles.recName} numberOfLines={1}>
                            {dish.name}
                          </Text>
                          <Text style={styles.recPrice}>{dish.price}</Text>
                        </View>
                        <Text style={styles.recReason} numberOfLines={2}>
                          {rec.reason}
                        </Text>
                        <View style={styles.recFooter}>
                          <Text style={styles.recNutrition}>
                            {dish.calories} kcal • {dish.protein}
                          </Text>
                          <Pressable
                            onPress={(e) => {
                              e.stopPropagation?.();
                              handleAddDish(dish);
                            }}
                            style={[styles.addBtn, isAdded && styles.addedBtn]}
                            hitSlop={6}
                          >
                            <Text style={styles.addBtnText}>
                              {isAdded ? 'Added ✓' : '+ Add to Cart'}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {msg.promo && (
              <View style={[styles.promoCard, Shadows.soft]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.promoCode}>{msg.promo.code}</Text>
                  <Text style={styles.promoTitle}>{msg.promo.title}</Text>
                </View>
                <Pressable
                  onPress={() => applyPromo(msg.promo || null)}
                  style={[
                    styles.applyPromoBtn,
                    appliedPromo?.code === msg.promo.code && styles.applyPromoBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.applyPromoText,
                      appliedPromo?.code === msg.promo.code && styles.applyPromoTextActive,
                    ]}
                  >
                    {appliedPromo?.code === msg.promo.code ? 'Applied ✓' : 'Apply Promo'}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        ))}

        {loading && (
          <View style={[styles.bubble, styles.assistantBubble, styles.loadingRow]}>
            <ActivityIndicator size="small" color={Colors.coral} />
            <Text style={styles.loadingLabel}>Farrel is picking fresh dishes...</Text>
          </View>
        )}
      </ScrollView>

      {/* Chat Input Bar */}
      <View
        style={[
          styles.inputBar,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Craving spicy salmon, light greens..."
          placeholderTextColor={Colors.textLight}
          returnKeyType="send"
          onSubmitEditing={() => sendQuery({ customMessage: input })}
        />
        <Pressable
          onPress={() => sendQuery({ customMessage: input })}
          disabled={loading || (!input.trim() && !flavor && !activity)}
          style={({ pressed }) => [
            styles.sendBtn,
            (loading || (!input.trim() && !flavor && !activity)) && { opacity: 0.45 },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Feather name="send" size={18} color={Colors.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  controlsCard: {
    backgroundColor: Colors.white,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    gap: Spacing.sm,
  },
  chipsScroll: {
    paddingHorizontal: Spacing.lg,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  chipTextActive: {
    color: Colors.white,
  },
  chipDivider: {
    width: 1,
    height: 18,
    backgroundColor: Colors.border,
    marginHorizontal: 2,
  },
  quickActionRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  surpriseBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.coral,
    paddingVertical: 10,
    borderRadius: BorderRadius.pill,
  },
  surpriseBtnText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.white,
  },
  matchBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
  },
  matchBtnText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 13,
    color: Colors.white,
  },
  messagesScroll: { flex: 1 },
  messagesContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  msgGroup: { gap: Spacing.sm },
  bubble: {
    maxWidth: '86%',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.primary,
  },
  bubbleText: {
    fontFamily: Fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.primary,
  },
  userBubbleText: {
    color: Colors.white,
  },
  recsWrap: { gap: Spacing.sm },
  recCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: Spacing.md,
    alignItems: 'center',
  },
  recImg: {
    width: 78,
    height: 78,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.beige,
  },
  recBody: { flex: 1 },
  recTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  recName: {
    flex: 1,
    fontFamily: Fonts.heading,
    fontSize: 15,
    color: Colors.primary,
  },
  recPrice: {
    fontFamily: Fonts.bodyBold,
    fontSize: 14,
    color: Colors.coral,
  },
  recReason: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
    marginBottom: 6,
    lineHeight: 16,
  },
  recFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recNutrition: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.textMuted,
  },
  addBtn: {
    backgroundColor: Colors.coral,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.pill,
  },
  addedBtn: {
    backgroundColor: Colors.primary,
  },
  addBtnText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.white,
  },
  promoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFAF7',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.coral,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  promoCode: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.coral,
    letterSpacing: 1,
  },
  promoTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
    marginTop: 1,
  },
  applyPromoBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  applyPromoBtnActive: {
    backgroundColor: Colors.primary,
  },
  applyPromoText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  applyPromoTextActive: {
    color: Colors.white,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingLabel: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.primary,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
