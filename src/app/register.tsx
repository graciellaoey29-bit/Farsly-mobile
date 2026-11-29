import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter, Redirect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { getFoodImage } from '@/utils/imageHelper';

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { register, isAuthenticated, isLoading: authLoading } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authLoading) return null;
  if (isAuthenticated) return <Redirect href="/(tabs)" />;

  const handleRegister = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    if (cleanName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Please provide a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await register(cleanName, cleanEmail, password);
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e instanceof Error ? e.message : 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const heroImage = getFoodImage('/assets/images/hero-bowl.jpg');

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingBottom: Math.max(insets.bottom, 24) + Spacing.lg },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Large Food Photography Hero Banner */}
        <View style={styles.imageHeroContainer}>
          <Image source={heroImage} style={styles.imageHero} resizeMode="cover" />
          <View style={styles.imageOverlay} />

          {/* Dismiss / Back Button */}
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={[styles.dismissBtn, { top: insets.top + 10 }]}
            hitSlop={10}
          >
            <Feather name="x" size={20} color={Colors.primary} />
          </Pressable>

          {/* Brand Mark Overlaid */}
          <View style={styles.brandHeroContent}>
            <Text style={styles.brandBadge}>JOIN OUR TABLE</Text>
            <Text style={styles.brandTitle}>Farsly</Text>
            <Text style={styles.brandTagline}>Wholesome meals crafted with intention.</Text>
          </View>
        </View>

        {/* Form Card */}
        <View style={[styles.formCard, Shadows.card]}>
          <Text style={styles.heading}>Create Account</Text>
          <Text style={styles.subtitle}>
            Sign up to order fresh bowls, save favorites, and track deliveries
          </Text>

          {error && (
            <View style={styles.errorContainer}>
              <Feather name="alert-circle" size={16} color={Colors.rose} style={{ marginRight: 6 }} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Full Name */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputWrapper}>
              <Feather name="user" size={17} color={Colors.secondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Sarah Customer"
                placeholderTextColor={Colors.textLight}
                autoCapitalize="words"
                value={name}
                onChangeText={setName}
                editable={!isLoading}
              />
            </View>
          </View>

          {/* Email Address */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputWrapper}>
              <Feather name="mail" size={17} color={Colors.secondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="sarah@example.com"
                placeholderTextColor={Colors.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
                editable={!isLoading}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password (minimum 6 characters)</Text>
            <View style={styles.inputWrapper}>
              <Feather name="lock" size={17} color={Colors.secondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={Colors.textLight}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={!isLoading}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                style={styles.eyeBtn}
                hitSlop={8}
              >
                <Feather
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={18}
                  color={Colors.secondary}
                />
              </Pressable>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.inputWrapper}>
              <Feather name="check-circle" size={17} color={Colors.secondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Repeat password"
                placeholderTextColor={Colors.textLight}
                secureTextEntry={!showConfirmPassword}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!isLoading}
              />
              <Pressable
                onPress={() => setShowConfirmPassword((prev) => !prev)}
                style={styles.eyeBtn}
                hitSlop={8}
              >
                <Feather
                  name={showConfirmPassword ? 'eye-off' : 'eye'}
                  size={18}
                  color={Colors.secondary}
                />
              </Pressable>
            </View>
          </View>

          {/* Submit Button */}
          <Pressable
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <View style={styles.btnContent}>
                <Text style={styles.buttonText}>Create Account</Text>
                <Feather name="arrow-right" size={16} color={Colors.white} />
              </View>
            )}
          </Pressable>

          {/* Switch to Sign In */}
          <Pressable
            onPress={() => router.push('/login')}
            style={styles.linkContainer}
            disabled={isLoading}
          >
            <Text style={styles.linkText}>
              Already have an account? <Text style={styles.linkBold}>Sign In</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: Colors.background,
  },
  imageHeroContainer: {
    width: '100%',
    height: 220,
    position: 'relative',
    backgroundColor: Colors.primary,
  },
  imageHero: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(32, 55, 47, 0.58)',
  },
  dismissBtn: {
    position: 'absolute',
    right: Spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    ...Shadows.soft,
  },
  brandHeroContent: {
    position: 'absolute',
    bottom: 22,
    left: Spacing.xl,
    right: Spacing.xl,
  },
  brandBadge: {
    fontFamily: Fonts.bodyBold,
    fontSize: 9,
    color: Colors.coral,
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  brandTitle: {
    fontFamily: Fonts.heading,
    fontSize: 32,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  brandTagline: {
    fontFamily: Fonts.body,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  formCard: {
    backgroundColor: Colors.white,
    marginTop: -18,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
    flex: 1,
  },
  heading: {
    fontFamily: Fonts.heading,
    fontSize: 24,
    color: Colors.primary,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
    lineHeight: 18,
    marginBottom: Spacing.lg,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDECEA',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#F8B4B4',
  },
  errorText: {
    fontFamily: Fonts.bodyMedium,
    fontSize: 12,
    color: Colors.rose,
    flex: 1,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.md,
    height: 48,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.primary,
    height: '100%',
    padding: 0,
  },
  eyeBtn: {
    padding: Spacing.xs,
  },
  button: {
    backgroundColor: Colors.coral,
    borderRadius: BorderRadius.pill,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
    ...Shadows.soft,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  buttonText: {
    fontFamily: Fonts.bodySemiBold,
    fontSize: 15,
    color: Colors.white,
  },
  linkContainer: {
    marginTop: Spacing.xl,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  linkText: {
    fontFamily: Fonts.body,
    fontSize: 13,
    color: Colors.secondary,
  },
  linkBold: {
    fontFamily: Fonts.bodySemiBold,
    color: Colors.coral,
  },
});
