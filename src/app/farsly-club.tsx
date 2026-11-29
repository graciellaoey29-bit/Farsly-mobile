import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { MembershipSkeleton } from '@/components/SkeletonLoader';
import { useAuth } from '@/context/AuthContext';
import {
  apiGetMembership,
  apiGetMembershipPlans,
  apiEnrollMembership,
  apiUpgradeMembership,
  apiRenewMembership,
  apiRedeemVoucher,
} from '@/services/api';
import type {
  MembershipAccount,
  MembershipTierInfo,
  MembershipVoucher,
  MembershipRedemption,
  MembershipTierId,
} from '@/types';

export default function FarslyClubScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated } = useAuth();

  const [enrolled, setEnrolled] = useState(false);
  const [membership, setMembership] = useState<MembershipAccount | null>(null);
  const [tiers, setTiers] = useState<MembershipTierInfo[]>([]);
  const [vouchers, setVouchers] = useState<MembershipVoucher[]>([]);
  const [redemptions, setRedemptions] = useState<MembershipRedemption[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMembership = useCallback(async () => {
    try {
      setError(null);
      if (isAuthenticated && user?.role === 'customer') {
        const data = await apiGetMembership();
        setEnrolled(data.enrolled);
        setMembership(data.membership);
        setTiers(data.tiers || []);
        setVouchers(data.vouchers || []);
        setRedemptions(data.redemptions || []);
      } else {
        const plans = await apiGetMembershipPlans();
        setEnrolled(false);
        setMembership(null);
        setTiers(plans.tiers || []);
        setVouchers(plans.vouchers || []);
        setRedemptions([]);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load Farsly Club details.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    loadMembership();
  }, [loadMembership]);

  const onRefresh = () => {
    setRefreshing(true);
    loadMembership();
  };

  const applyPayload = (data: {
    enrolled: boolean;
    membership: MembershipAccount | null;
    tiers: MembershipTierInfo[];
    vouchers: MembershipVoucher[];
    redemptions: MembershipRedemption[];
  }) => {
    setEnrolled(data.enrolled);
    setMembership(data.membership);
    setTiers(data.tiers || []);
    setVouchers(data.vouchers || []);
    setRedemptions(data.redemptions || []);
  };

  const handleEnroll = async (tier: MembershipTierId = 'Seedling') => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    try {
      setActionLoading(`enroll-${tier}`);
      const data = await apiEnrollMembership(tier);
      applyPayload(data);
      Alert.alert(
        'Welcome to Farsly Club!',
        `You are now an active ${data.membership?.tier || tier} member with ${data.membership?.points || 50} bonus points.`,
      );
    } catch (err: any) {
      Alert.alert('Enrollment Failed', err.message || 'Could not complete enrollment.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUpgrade = async (tier: MembershipTierId) => {
    if (!membership || membership.tier === tier) return;
    Alert.alert(
      `Switch to ${tier} Tier`,
      `Update your Farsly Club tier to ${tier}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              setActionLoading(`tier-${tier}`);
              const data = await apiUpgradeMembership(tier);
              applyPayload(data);
            } catch (err: any) {
              Alert.alert('Update Failed', err.message || 'Could not switch tier.');
            } finally {
              setActionLoading(null);
            }
          },
        },
      ],
    );
  };

  const handleRenew = async () => {
    try {
      setActionLoading('renew');
      const data = await apiRenewMembership();
      applyPayload(data);
      Alert.alert('Membership Renewed', 'Your Farsly Club membership is active for another year.');
    } catch (err: any) {
      Alert.alert('Renewal Failed', err.message || 'Could not renew membership.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRedeem = (voucher: MembershipVoucher) => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!enrolled || !membership) {
      Alert.alert('Join Farsly Club', 'Enroll in Farsly Club first to claim member rewards.');
      return;
    }
    if (membership.status === 'expired') {
      Alert.alert('Membership Expired', 'Renew your membership to redeem rewards.');
      return;
    }
    if (voucher.pointsRequired > membership.points) {
      Alert.alert(
        'Insufficient Points',
        `You need ${voucher.pointsRequired} points to redeem this reward. Current balance: ${membership.points} points.`,
      );
      return;
    }

    Alert.alert(
      voucher.isFree ? 'Claim Welcome Reward' : 'Redeem Reward',
      voucher.isFree
        ? `Claim ${voucher.title} with code "${voucher.code}"?`
        : `Redeem ${voucher.title} for ${voucher.pointsRequired} points?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Redeem Now',
          onPress: async () => {
            try {
              setActionLoading(`redeem-${voucher.code}`);
              const data = await apiRedeemVoucher(voucher.code);
              applyPayload(data);
              Alert.alert(
                'Reward Redeemed! 🎉',
                `Voucher code "${voucher.code}" has been saved to your redemption history.`,
              );
            } catch (err: any) {
              Alert.alert('Redemption Failed', err.message || 'Unable to redeem voucher.');
            } finally {
              setActionLoading(null);
            }
          },
        },
      ],
    );
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const parsed = new Date(dateStr.replace(' ', 'T') + (dateStr.includes('Z') ? '' : 'Z'));
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isExpired = membership?.status === 'expired';
  const claimedCodes = new Set(redemptions.map((r) => r.voucherCode));

  return (
    <View style={styles.container}>
      <PageHeader title="Farsly Club" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + Spacing.xl },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.coral}
            colors={[Colors.coral]}
          />
        }
      >
        {loading ? (
          <MembershipSkeleton />
        ) : error ? (
          <EmptyState
            icon="wifi-off"
            variant="error"
            title="Could Not Load Farsly Club"
            description={error}
            actionTitle="Retry"
            onAction={() => {
              setLoading(true);
              loadMembership();
            }}
          />
        ) : (
          <>
            {/* Hero Membership Card (Member vs Non-Member / Guest) */}
            {enrolled && membership ? (
              <View style={[styles.membershipCard, Shadows.card]}>
                <View style={styles.cardTopRow}>
                  <View style={styles.clubLogoRow}>
                    <Feather name="award" size={20} color={Colors.coral} />
                    <Text style={styles.clubTitle}>FARSLY CLUB</Text>
                  </View>
                  <View
                    style={[
                      styles.tierPill,
                      isExpired && { backgroundColor: Colors.rose },
                    ]}
                  >
                    <Text style={styles.tierPillText}>
                      {isExpired ? 'EXPIRED' : `${membership.tier.toUpperCase()} TIER`}
                    </Text>
                  </View>
                </View>

                <Text style={styles.cardName}>{user?.name || 'Valued Member'}</Text>
                <Text style={styles.memberId}>
                  Member ID: {membership.memberCode} •{' '}
                  {isExpired ? 'Expired on ' : 'Renews '}
                  {formatDate(membership.expiresAt)}
                </Text>

                {/* Progress Bar to Next Tier */}
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>
                      {membership.nextTier
                        ? `${membership.pointsToNextTier} pts to ${membership.nextTier} Tier`
                        : 'Top Tier Unlocked 🌳'}
                    </Text>
                    <Text style={styles.progressPercent}>{membership.progressPercent}%</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${membership.progressPercent}%` },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.cardBottomRow}>
                  <View>
                    <Text style={styles.pointsLabel}>Available Points</Text>
                    <Text style={styles.pointsValue}>{membership.points} pts</Text>
                  </View>

                  <View style={styles.pointsRateBadge}>
                    <Text style={styles.pointsRateText}>Earn 1 pt / $1</Text>
                  </View>
                </View>

                {isExpired && (
                  <View style={styles.expiredBanner}>
                    <Text style={styles.expiredBannerText}>
                      Your annual membership expired. Renew now to keep redeeming rewards.
                    </Text>
                    <Button
                      title="Renew Now"
                      onPress={handleRenew}
                      loading={actionLoading === 'renew'}
                      variant="primary"
                      size="sm"
                    />
                  </View>
                )}
              </View>
            ) : (
              <View style={[styles.membershipCard, Shadows.card]}>
                <View style={styles.cardTopRow}>
                  <View style={styles.clubLogoRow}>
                    <Feather name="award" size={20} color={Colors.coral} />
                    <Text style={styles.clubTitle}>FARSLY CLUB</Text>
                  </View>
                  <View style={styles.tierPill}>
                    <Text style={styles.tierPillText}>FREE TO JOIN</Text>
                  </View>
                </View>

                <Text style={styles.cardName}>Nourishment That Rewards You</Text>
                <Text style={styles.nonMemberDesc}>
                  Earn 1 point per $1 spent, unlock up to 15% off every bowl, and enjoy complimentary artisanal drinks and free delivery.
                </Text>

                <View style={styles.joinActionRow}>
                  {isAuthenticated ? (
                    <Button
                      title="Join Farsly Club (+50 Bonus Pts)"
                      onPress={() => handleEnroll('Seedling')}
                      loading={actionLoading === 'enroll-Seedling'}
                      variant="primary"
                      size="lg"
                      style={{ flex: 1 }}
                    />
                  ) : (
                    <Button
                      title="Sign In to Join Club"
                      onPress={() => router.push('/login')}
                      variant="primary"
                      size="lg"
                      style={{ flex: 1 }}
                    />
                  )}
                </View>
              </View>
            )}

            {/* Membership Tiers Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Membership Tiers</Text>
              <Text style={styles.sectionSubtitle}>
                Unlock richer organic benefits as you dine with us.
              </Text>

              <View style={styles.tiersContainer}>
                {tiers.map((tier) => {
                  const isCurrent = enrolled && membership?.tier === tier.id;
                  return (
                    <View
                      key={tier.id}
                      style={[
                        styles.tierCard,
                        isCurrent && styles.tierCardActive,
                        Shadows.soft,
                      ]}
                    >
                      <View style={styles.tierHeader}>
                        <Text style={styles.tierEmoji}>{tier.emoji}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.tierName}>
                            {tier.name} {isCurrent ? '(Current)' : ''}
                          </Text>
                          <Text style={styles.tierReq}>{tier.rangeLabel}</Text>
                        </View>

                        {enrolled && !isCurrent && (
                          <Button
                            title="Switch"
                            onPress={() => handleUpgrade(tier.id)}
                            loading={actionLoading === `tier-${tier.id}`}
                            variant="outline"
                            size="sm"
                          />
                        )}
                      </View>
                      {tier.perks.map((perk, idx) => (
                        <Text key={idx} style={styles.tierBenefit}>
                          • {perk}
                        </Text>
                      ))}
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Available Vouchers & Rewards */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Available Vouchers & Rewards</Text>
              <Text style={styles.sectionSubtitle}>
                Redeem points for handcrafted rewards and meal perks.
              </Text>

              {vouchers.map((voucher) => {
                const pointsBalance = membership?.points || 0;
                const canAfford = enrolled && !isExpired && pointsBalance >= voucher.pointsRequired;
                const alreadyClaimedFree = voucher.isFree && claimedCodes.has(voucher.code);

                return (
                  <View key={voucher.code} style={[styles.voucherCard, Shadows.soft]}>
                    <View style={styles.voucherLeft}>
                      <View style={styles.voucherDashed}>
                        <Text style={styles.voucherCode}>{voucher.code}</Text>
                      </View>
                      <Text style={styles.voucherTitle}>{voucher.title}</Text>
                      <Text style={styles.voucherDesc}>{voucher.description}</Text>
                    </View>

                    <View style={styles.voucherRight}>
                      {voucher.isFree ? (
                        <Button
                          title={alreadyClaimedFree ? 'Claimed' : 'Claim Free'}
                          onPress={() => handleRedeem(voucher)}
                          loading={actionLoading === `redeem-${voucher.code}`}
                          variant={alreadyClaimedFree ? 'secondary' : 'primary'}
                          size="sm"
                          disabled={alreadyClaimedFree || !enrolled || isExpired}
                        />
                      ) : (
                        <Button
                          title={`${voucher.pointsRequired} pts`}
                          onPress={() => handleRedeem(voucher)}
                          loading={actionLoading === `redeem-${voucher.code}`}
                          variant={canAfford ? 'primary' : 'secondary'}
                          size="sm"
                          disabled={!canAfford}
                        />
                      )}
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Redemption History */}
            {enrolled && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Redemption History</Text>
                <Text style={styles.sectionSubtitle}>
                  Your claimed vouchers and rewards activity.
                </Text>

                {redemptions.length === 0 ? (
                  <View style={styles.emptyHistoryBox}>
                    <Feather name="gift" size={20} color={Colors.secondary} />
                    <Text style={styles.emptyHistoryText}>
                      No rewards redeemed yet. Claim your welcome voucher or redeem points above!
                    </Text>
                  </View>
                ) : (
                  redemptions.map((entry) => (
                    <View key={entry.id} style={[styles.historyRow, Shadows.soft]}>
                      <View style={styles.historyIconBox}>
                        <Feather name="check-circle" size={16} color={Colors.success} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.historyTitle}>{entry.voucherTitle}</Text>
                        <Text style={styles.historyMeta}>
                          Code: {entry.voucherCode} • {formatDate(entry.redeemedAt)}
                        </Text>
                      </View>
                      <Text style={styles.historyPoints}>
                        {entry.pointsSpent > 0 ? `-${entry.pointsSpent} pts` : 'Free'}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  membershipCard: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  clubLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clubTitle: {
    fontFamily: Fonts.heading,
    fontSize: 14,
    color: Colors.white,
    letterSpacing: 1.5,
  },
  tierPill: {
    backgroundColor: Colors.coral,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.pill,
  },
  tierPillText: {
    fontFamily: Fonts.bodyBold,
    fontSize: 10,
    color: Colors.white,
    letterSpacing: 0.8,
  },
  cardName: {
    fontFamily: Fonts.heading,
    fontSize: 22,
    color: Colors.white,
    marginBottom: 4,
  },
  memberId: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: Spacing.lg,
  },
  nonMemberDesc: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.82)',
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  joinActionRow: {
    flexDirection: 'row',
  },
  progressSection: {
    marginBottom: Spacing.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  progressPercent: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.coral,
  },
  progressTrack: {
    height: 7,
    borderRadius: BorderRadius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.pill,
    backgroundColor: Colors.coral,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
    paddingTop: Spacing.md,
  },
  pointsLabel: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  pointsValue: {
    fontFamily: Fonts.heading,
    fontSize: 24,
    color: Colors.white,
    marginTop: 2,
  },
  pointsRateBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.sm,
  },
  pointsRateText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 11,
    color: Colors.white,
  },
  expiredBanner: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: 'rgba(185, 93, 93, 0.25)',
    gap: Spacing.sm,
  },
  expiredBannerText: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.white,
    lineHeight: 17,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontFamily: Fonts.heading,
    fontSize: 19,
    color: Colors.primary,
  },
  sectionSubtitle: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.secondary,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  tiersContainer: {
    gap: Spacing.md,
  },
  tierCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
  },
  tierCardActive: {
    borderColor: Colors.coral,
    backgroundColor: '#FFFAF7',
  },
  tierHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.sm,
  },
  tierEmoji: {
    fontSize: 26,
  },
  tierName: {
    fontFamily: Fonts.heading,
    fontSize: 16,
    color: Colors.primary,
  },
  tierReq: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
  },
  tierBenefit: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primary,
    lineHeight: 18,
    marginTop: 2,
  },
  voucherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  voucherLeft: {
    flex: 1,
    marginRight: Spacing.md,
  },
  voucherDashed: {
    borderWidth: 1,
    borderColor: Colors.coral,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  voucherCode: {
    fontFamily: Fonts.bodyBold,
    fontSize: 11,
    color: Colors.coral,
    letterSpacing: 1,
  },
  voucherTitle: {
    fontFamily: Fonts.heading,
    fontSize: 15,
    color: Colors.primary,
  },
  voucherDesc: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 2,
    lineHeight: 15,
  },
  voucherRight: {
    alignItems: 'flex-end',
  },
  emptyHistoryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.beige,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
  },
  emptyHistoryText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 12,
    color: Colors.primary,
    lineHeight: 18,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  historyIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyTitle: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  historyMeta: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 2,
  },
  historyPoints: {
    fontFamily: Fonts.bodyBold,
    fontSize: 12,
    color: Colors.coral,
  },
});
