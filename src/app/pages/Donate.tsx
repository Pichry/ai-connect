import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Check, Share2, ArrowRight, Lock, Smartphone, CreditCard, Loader2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { api, ApiError } from '../../lib/api';
import type { DonationTierDto, SiteSettings } from '../../lib/types';
import { ImageWithFallback } from '../components/ImageWithFallback';

type DonationStep = 'amount' | 'type' | 'info' | 'payment' | 'review' | 'awaiting' | 'success' | 'failed';

// Sandbox uses EUR; production for Rwanda uses RWF. The amount sent to
// the backend is in the smallest currency unit (cents for EUR, ones for RWF).
// For the current sandbox setup we send dollar × 100 → backend treats as EUR cents.
const AMOUNT_MULTIPLIER = 100;

interface DonationFormData {
  amount: number | null;
  customAmount: string;
  type: 'once' | 'monthly';
  fullName: string;
  email: string;
  phone: string;
  anonymous: boolean;
  paymentMethod: 'mobile' | 'card' | null;
}

const PRESET_AMOUNTS = [
  { value: 5, label: '$5', description: 'Supports 1 youth in a workshop' },
  { value: 10, label: '$10', description: 'Sponsors cultural learning materials', popular: true },
  { value: 25, label: '$25', description: 'Funds a community event' },
  { value: 50, label: '$50', description: 'Supports full year program' },
];

const IMPACT_STATS = [
  { number: '500+', label: 'Youth Empowered' },
  { number: '25+', label: 'Events Hosted' },
  { number: '10+', label: 'Research Publications' },
  { number: '15+', label: 'Partner Organizations' },
];

const AgasekeImpact = ({
  amount,
  stage,
  animateToken = false,
}: {
  amount: number;
  stage: 'empty' | 'interactive' | 'success';
  animateToken?: boolean;
}) => {
  const fillPercent = Math.min(amount / 50, 1);
  const fillHeight = 72 * fillPercent;

  const milestone =
    fillPercent === 0
      ? { badge: 'Waiting', message: 'Your impact basket is waiting to be filled.' }
      : fillPercent < 0.25
      ? { badge: '25%', message: 'First threads of impact are woven.' }
      : fillPercent < 0.5
      ? { badge: '50%', message: 'Community is growing stronger.' }
      : fillPercent < 0.75
      ? { badge: '75%', message: 'Warm golden glow appears.' }
      : fillPercent < 1
      ? { badge: 'Almost full', message: 'Impact is becoming powerful.' }
      : { badge: 'Full', message: 'The Agaseke is full. Real change has been created.' };

  return (
    <div className="bg-card rounded-3xl p-6 shadow-xl mb-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Agaseke of Impact</h3>
          <p className="text-sm text-muted-foreground">{milestone.message}</p>
        </div>
        <span className="inline-flex items-center rounded-full bg-accent/10 text-accent px-3 py-1 text-sm font-semibold">
          {milestone.badge}
        </span>
      </div>

      <div className="relative mx-auto w-full max-w-[280px]">
        <motion.div
          animate={
            stage === 'empty'
              ? { scale: [1, 1.01, 1], opacity: [0.95, 1, 0.95] }
              : { scale: 1 }
          }
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-3xl bg-gradient-to-br from-accent/5 to-transparent pointer-events-none"
        />

        <div className="absolute inset-x-0 top-0 h-4 rounded-full bg-accent/10 blur-xl opacity-70" />

        <motion.div
          initial={{ opacity: stage === 'empty' ? 0.7 : 1, scale: stage === 'success' ? 1.01 : 1 }}
          animate={{ opacity: 1, scale: stage === 'success' ? [1, 1.02, 1] : 1 }}
          transition={{ duration: 1.4, repeat: stage === 'success' ? Infinity : 0 }}
          className="relative rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 pointer-events-none">
            <AnimatePresence>
              {animateToken && (
                <motion.div
                  key="impact-token"
                  initial={{ opacity: 0, y: -60, scale: 0.6 }}
                  animate={{ opacity: 1, y: 70, scale: [1, 0.9, 1], rotate: [0, 12, -12, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                  className="absolute left-1/2 top-4 -translate-x-1/2 w-12 h-12 rounded-full bg-accent/20 border border-accent/40 shadow-xl flex items-center justify-center"
                >
                  <span className="text-accent text-lg">✨</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <svg viewBox="0 0 260 260" className="w-full h-auto relative z-10">
            <defs>
              <mask id="fillMask">
                <rect x="60" y={182 - fillHeight} width="140" height={fillHeight} fill="white" />
              </mask>
              <linearGradient id="basketBody" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={stage === 'empty' ? '#E9E5DD' : '#D4AF37'} />
                <stop offset="100%" stopColor={stage === 'empty' ? '#F6F2E8' : '#B8943F'} />
              </linearGradient>
              <linearGradient id="basketGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFE7A7" stopOpacity={fillPercent >= 0.75 ? 0.55 : 0} />
                <stop offset="100%" stopColor="#F6F2E8" stopOpacity="0" />
              </linearGradient>
            </defs>

            <ellipse cx="130" cy="215" rx="95" ry="55" fill={stage === 'empty' ? '#E9E5DD' : '#B8943F'} opacity="0.35" />
            <ellipse cx="130" cy="155" rx="84" ry="62" fill="url(#basketBody)" />
            <path d="M 50 155 Q 130 75 210 155 Q 200 210 60 210 Z" fill="url(#basketBody)" />
            <path d="M 50 155 Q 130 75 210 155 Q 200 210 60 210 Z" fill="none" stroke={stage === 'empty' ? '#B7B0A4' : '#7A5230'} strokeWidth="4" opacity="0.85" />
            <path d="M 50 155 Q 130 75 210 155" fill="none" stroke={stage === 'empty' ? '#B7B0A4' : '#0B3D2E'} strokeWidth="6" opacity="0.45" />

            {fillPercent >= 0.25 && (
              <g stroke={stage === 'empty' ? '#B7B0A4' : '#7A5230'} strokeWidth="2" opacity="0.85">
                <path d="M 65 170 Q 130 160 195 170" />
                <path d="M 65 185 Q 130 175 195 185" />
              </g>
            )}
            {fillPercent >= 0.5 && (
              <g stroke={stage === 'empty' ? '#B7B0A4' : '#D4AF37'} strokeWidth="1.5" opacity="0.85">
                <path d="M 75 160 Q 68 190 75 215" />
                <path d="M 100 150 Q 95 190 100 220" />
                <path d="M 125 145 Q 125 190 125 220" />
                <path d="M 150 150 Q 155 190 150 220" />
                <path d="M 175 160 Q 182 190 175 215" />
              </g>
            )}
            {fillPercent >= 0.75 && (
              <path d="M 80 130 Q 130 98 180 130 Q 170 182 90 182 Z" fill="url(#basketGlow)" opacity="0.9" />
            )}

            <motion.path
              d="M 60 210 Q 130 120 200 210 L 200 210 Q 170 225 130 225 Q 90 225 60 210 Z"
              fill={stage === 'empty' ? '#F8F5F0' : '#0B3D2E'}
              mask="url(#fillMask)"
              initial={{ opacity: 0 }}
              animate={{ opacity: stage === 'empty' ? 0.15 : 0.92, y: stage === 'success' ? [-3, 0, -3] : 0 }}
              transition={{ duration: 1.3, repeat: stage === 'success' ? Infinity : 0, ease: 'easeInOut' }}
            />
          </svg>

          <div className="absolute inset-0 pointer-events-none">
            {fillPercent >= 0.75 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.25, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-x-10 top-14 h-20 rounded-full bg-gradient-to-b from-yellow-200/20 to-transparent"
              />
            )}
          </div>
        </motion.div>
      </div>

      <div className="mt-4 rounded-2xl border border-border/80 bg-background/80 p-4 text-sm text-muted-foreground">
        {fillPercent === 0 ? (
          <p>Your impact basket is waiting to be filled. Tap donate to place the first thread.</p>
        ) : (
          <p>
            {fillPercent < 1
              ? 'Every donation adds a new thread, leaf or spark to the Agaseke. Keep the momentum going.'
              : 'The basket is now complete — your gift has created a full circle of change.'}
          </p>
        )}
      </div>
    </div>
  );
};

export function Donate() {
  const [step, setStep] = useState<DonationStep>('amount');
  const [isDonationAnimating, setIsDonationAnimating] = useState(false);
  const [txRef, setTxRef] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const pollAttemptsRef = useRef(0);
  const [formData, setFormData] = useState<DonationFormData>({
    amount: null,
    customAmount: '',
    type: 'once',
    fullName: '',
    email: '',
    phone: '',
    anonymous: false,
    paymentMethod: null,
  });

  // Editable content (donation tiers + impact copy) loaded from the API.
  const [tiers, setTiers] = useState<DonationTierDto[] | null>(null);
  const [impact, setImpact] = useState({
    title: 'Why Your Gift Matters',
    text: "IBG CBC is a youth-led cultural organization dedicated to preserving Rwanda's rich heritage while empowering the next generation of leaders. Every dollar you donate directly supports:",
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [tierData, settingsData] = await Promise.all([
          api.get<DonationTierDto[]>('/donation-tiers'),
          api.get<SiteSettings>('/site-settings'),
        ]);
        if (!active) return;
        if (tierData && tierData.length) setTiers(tierData);
        if (settingsData) {
          setImpact((prev) => ({
            title: settingsData.donate_impact_title ?? prev.title,
            text: settingsData.donate_impact_text ?? prev.text,
          }));
        }
      } catch {
        // keep defaults
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Suggested amounts: admin-managed tiers if present, else the built-in presets.
  const presets = tiers
    ? tiers.map((t) => ({
        value: t.amount,
        label: t.label,
        description: t.description,
        popular: t.popular,
      }))
    : PRESET_AMOUNTS;

  // Poll status while waiting for MoMo prompt approval.
  useEffect(() => {
    if (step !== 'awaiting' || !txRef) return;
    let cancelled = false;
    const maxAttempts = 40; // 40 × 3s = 2 minutes

    const tick = async () => {
      if (cancelled) return;
      pollAttemptsRef.current += 1;
      try {
        const donation = await api.get<{ status: string }>(`/donations/${txRef}`);
        if (cancelled) return;
        if (donation.status === 'SUCCEEDED') {
          setStep('success');
          return;
        }
        if (donation.status === 'FAILED' || donation.status === 'CANCELLED') {
          setPaymentError('The payment was declined or cancelled. Please try again.');
          setStep('failed');
          return;
        }
        if (pollAttemptsRef.current >= maxAttempts) {
          setPaymentError(
            "We didn't receive confirmation in time. If you approved the prompt, your donation may still complete — check your email shortly.",
          );
          setStep('failed');
          return;
        }
        window.setTimeout(tick, 3000);
      } catch {
        if (!cancelled) window.setTimeout(tick, 3000);
      }
    };
    void tick();
    return () => {
      cancelled = true;
    };
  }, [step, txRef]);

  const getFinalAmount = () => formData.amount || parseFloat(formData.customAmount) || 0;
  const amount = getFinalAmount();
  const basketStage = step === 'success' ? 'success' : amount > 0 ? 'interactive' : 'empty';

  const handleAmountSelect = (value: number) => {
    setFormData({ ...formData, amount: value, customAmount: '' });
  };

  const handleCustomAmount = (value: string) => {
    setFormData({ ...formData, customAmount: value, amount: null });
  };

  const handleNext = () => {
    const steps: DonationStep[] = ['amount', 'type', 'info', 'payment', 'review', 'success'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    const steps: DonationStep[] = ['amount', 'type', 'info', 'payment', 'review', 'success'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  const completeDonation = async () => {
    if (isDonationAnimating) return;
    const usdAmount = getFinalAmount();
    if (usdAmount <= 0 || !formData.paymentMethod) return;

    setIsDonationAnimating(true);
    setPaymentError(null);

    const sharedDonor = {
      type: formData.type === 'once' ? 'ONCE' : 'MONTHLY',
      donorName: formData.fullName,
      donorEmail: formData.email,
      donorPhone: formData.phone,
      anonymous: formData.anonymous,
    };

    try {
      if (formData.paymentMethod === 'mobile') {
        const amount = Math.round(usdAmount * AMOUNT_MULTIPLIER);
        const res = await api.post<{ txRef: string; message: string }>(
          '/donations/mobile-money',
          { ...sharedDonor, amount },
        );
        setTxRef(res.txRef);
        pollAttemptsRef.current = 0;
        toast.info(res.message);
        setStep('awaiting');
      } else {
        // Card flow not supported by MTN MoMo Collections — backend was
        // switched from Flutterwave. Show a friendly message until either
        // a card provider is re-added or this option is removed from the UI.
        toast.error(
          'Card payments are not enabled right now. Please choose Mobile Money.',
        );
        setPaymentError('Card payments are not enabled. Please choose Mobile Money.');
        return;
      }
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
      toast.error(message);
      setPaymentError(message);
    } finally {
      setIsDonationAnimating(false);
    }
  };

  const retryDonation = () => {
    setPaymentError(null);
    setTxRef(null);
    setStep('payment');
  };

  const canProceed = () => {
    switch (step) {
      case 'amount':
        return getFinalAmount() > 0;
      case 'type':
        return true;
      case 'info':
        return formData.fullName && formData.email && formData.phone;
      case 'payment':
        return formData.paymentMethod;
      case 'review':
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary/10 to-accent/5 py-12 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Support Cultural Impact
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your support helps empower youth, promote culture, and connect Rwanda to global opportunities.
          </p>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {step !== 'success' && step !== 'awaiting' && step !== 'failed' && (
          <div className="grid lg:grid-cols-2 gap-12 mb-12">
            {/* LEFT SIDE - Emotional Message & Impact */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="order-2 lg:order-1"
            >
              <AgasekeImpact
                amount={amount}
                stage={basketStage}
                animateToken={isDonationAnimating && step === 'review'}
              />

              {/* Hero Image */}
              <div className="rounded-2xl overflow-hidden mb-8 shadow-xl h-80">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBZnJpY2FuJTIweW91dGglMjBjb21tdW5pdHl8ZW58MXx8fHwxNzc3NTcxNTk3fDA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Youth community gathering"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Mission Statement */}
              <div className="bg-card rounded-2xl p-8 shadow-lg mb-8">
                <h3 className="text-2xl font-bold text-foreground mb-4">{impact.title}</h3>
                <p className="text-muted-foreground mb-4 leading-relaxed whitespace-pre-line">
                  {impact.text}
                </p>
                <ul className="space-y-3">
                  {[
                    'Educational programs for youth',
                    'Cultural preservation initiatives',
                    'Research and advocacy work',
                    'Community events and celebrations'
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span className="text-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Impact Stats */}
              <div className="grid grid-cols-2 gap-4">
                {IMPACT_STATS.map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="bg-card rounded-xl p-6 text-center shadow-lg"
                  >
                    <div className="text-3xl font-bold text-accent mb-2">{stat.number}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* RIGHT SIDE - Donation Form */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="order-1 lg:order-2"
            >
              <div className="sticky top-32">
                <AnimatePresence mode="wait">
                  {/* STEP 1: Amount Selection */}
                  {step === 'amount' && (
                    <motion.div
                      key="amount"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-card rounded-2xl p-8 shadow-xl"
                    >
                      <h2 className="text-2xl font-bold text-foreground mb-2">Choose Your Impact</h2>
                      <p className="text-muted-foreground mb-8">Select an amount or enter a custom donation</p>

                      {/* Preset Amounts */}
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        {presets.map((amt) => (
                          <motion.button
                            key={amt.value}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAmountSelect(amt.value)}
                            className={`relative p-4 rounded-xl border-2 transition-all ${
                              formData.amount === amt.value
                                ? 'border-accent bg-accent/10'
                                : 'border-border hover:border-accent/50'
                            }`}
                          >
                            {amt.popular && (
                              <div className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs font-bold px-2 py-1 rounded-full">
                                Popular
                              </div>
                            )}
                            <div className="font-bold text-lg text-foreground mb-1">{amt.label}</div>
                            <div className="text-xs text-muted-foreground text-left">{amt.description}</div>
                          </motion.button>
                        ))}
                      </div>

                      {/* Custom Amount */}
                      <div className="mb-8">
                        <label className="block text-sm font-medium text-foreground mb-3">
                          Custom amount
                        </label>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-foreground">$</span>
                          <input
                            type="number"
                            value={formData.customAmount}
                            onChange={(e) => handleCustomAmount(e.target.value)}
                            placeholder="0"
                            className="flex-1 px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                          />
                        </div>
                      </div>

                      {/* Next Button */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleNext}
                        disabled={!canProceed()}
                        className="w-full py-3 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        Continue <ArrowRight className="w-5 h-5" />
                      </motion.button>
                    </motion.div>
                  )}

                  {/* STEP 2: Donation Type */}
                  {step === 'type' && (
                    <motion.div
                      key="type"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-card rounded-2xl p-8 shadow-xl"
                    >
                      <h2 className="text-2xl font-bold text-foreground mb-8">Donation Type</h2>

                      <div className="space-y-4 mb-8">
                        {[
                          { id: 'once', label: 'One-time Donation', desc: 'Make a single contribution today' },
                          { id: 'monthly', label: 'Monthly Support', desc: 'Become a sustaining partner' }
                        ].map((option) => (
                          <motion.button
                            key={option.id}
                            whileHover={{ scale: 1.02 }}
                            onClick={() => setFormData({ ...formData, type: option.id as 'once' | 'monthly' })}
                            className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                              formData.type === option.id
                                ? 'border-accent bg-accent/10'
                                : 'border-border hover:border-accent/50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                                formData.type === option.id ? 'border-accent bg-accent' : 'border-border'
                              }`}>
                                {formData.type === option.id && <div className="w-2 h-2 bg-accent-foreground rounded-full" />}
                              </div>
                              <div>
                                <div className="font-semibold text-foreground">{option.label}</div>
                                <div className="text-sm text-muted-foreground">{option.desc}</div>
                              </div>
                            </div>
                          </motion.button>
                        ))}
                      </div>

                      <div className="flex gap-4">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={handleBack}
                          className="flex-1 py-3 rounded-lg border-2 border-border text-foreground hover:border-accent transition-all font-semibold"
                        >
                          Back
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={handleNext}
                          className="flex-1 py-3 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-all font-semibold flex items-center justify-center gap-2"
                        >
                          Continue <ArrowRight className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 3: Donor Information */}
                  {step === 'info' && (
                    <motion.div
                      key="info"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-card rounded-2xl p-8 shadow-xl"
                    >
                      <h2 className="text-2xl font-bold text-foreground mb-8">Your Information</h2>

                      <div className="space-y-6 mb-8">
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                          <input
                            type="text"
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            placeholder="Your full name"
                            className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">Email Address</label>
                          <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="you@example.com"
                            className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
                          <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            placeholder="+250 123 456 789"
                            className="w-full px-4 py-3 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-all"
                          />
                        </div>

                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id="anonymous"
                            checked={formData.anonymous}
                            onChange={(e) => setFormData({ ...formData, anonymous: e.target.checked })}
                            className="w-5 h-5 rounded border-border cursor-pointer"
                          />
                          <label htmlFor="anonymous" className="text-foreground cursor-pointer">
                            Donate anonymously
                          </label>
                        </div>
                      </div>

                      <div className="flex gap-4">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={handleBack}
                          className="flex-1 py-3 rounded-lg border-2 border-border text-foreground hover:border-accent transition-all font-semibold"
                        >
                          Back
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={handleNext}
                          disabled={!canProceed()}
                          className="flex-1 py-3 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          Continue <ArrowRight className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 4: Payment Method */}
                  {step === 'payment' && (
                    <motion.div
                      key="payment"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-card rounded-2xl p-8 shadow-xl"
                    >
                      <h2 className="text-2xl font-bold text-foreground mb-8">Payment Method</h2>

                      <div className="space-y-4 mb-8">
                        {[
                          { id: 'mobile', label: 'Mobile Money', desc: 'MTN MoMo / Airtel Money', icon: Smartphone },
                          { id: 'card', label: 'Credit/Debit Card', desc: 'Visa, Mastercard', icon: CreditCard }
                        ].map((method) => {
                          const Icon = method.icon;
                          return (
                            <motion.button
                              key={method.id}
                              whileHover={{ scale: 1.02 }}
                              onClick={() => setFormData({ ...formData, paymentMethod: method.id as 'mobile' | 'card' })}
                              className={`w-full p-4 rounded-lg border-2 text-left transition-all flex items-center gap-4 ${
                                formData.paymentMethod === method.id
                                  ? 'border-accent bg-accent/10'
                                  : 'border-border hover:border-accent/50'
                              }`}
                            >
                              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <Icon className="w-6 h-6 text-primary" />
                              </div>
                              <div>
                                <div className="font-semibold text-foreground">{method.label}</div>
                                <div className="text-sm text-muted-foreground">{method.desc}</div>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>

                      <div className="flex gap-4">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={handleBack}
                          className="flex-1 py-3 rounded-lg border-2 border-border text-foreground hover:border-accent transition-all font-semibold"
                        >
                          Back
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={handleNext}
                          disabled={!canProceed()}
                          className="flex-1 py-3 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                          Continue <ArrowRight className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 5: Review */}
                  {step === 'review' && (
                    <motion.div
                      key="review"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-card rounded-2xl p-8 shadow-xl"
                    >
                      <h2 className="text-2xl font-bold text-foreground mb-8">Review Your Donation</h2>

                      <div className="space-y-4 mb-8 p-6 bg-muted/30 rounded-xl">
                        <div className="flex justify-between items-center pb-4 border-b border-border">
                          <span className="text-muted-foreground">Amount</span>
                          <span className="text-2xl font-bold text-accent">${getFinalAmount()}</span>
                        </div>
                        <div className="flex justify-between items-center pb-4 border-b border-border">
                          <span className="text-muted-foreground">Frequency</span>
                          <span className="font-semibold text-foreground capitalize">{formData.type === 'once' ? 'One-time' : 'Monthly'}</span>
                        </div>
                        <div className="flex justify-between items-center pb-4 border-b border-border">
                          <span className="text-muted-foreground">Donor</span>
                          <span className="font-semibold text-foreground">{formData.anonymous ? 'Anonymous' : formData.fullName}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Payment Method</span>
                          <span className="font-semibold text-foreground capitalize">{formData.paymentMethod === 'mobile' ? 'Mobile Money' : 'Credit Card'}</span>
                        </div>
                      </div>

                      <div className="flex gap-4 mb-6">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={handleBack}
                          className="flex-1 py-3 rounded-lg border-2 border-border text-foreground hover:border-accent transition-all font-semibold"
                        >
                          Back
                        </motion.button>
                        <motion.button
                        whileHover={{ scale: 1.02 }}
                        onClick={completeDonation}
                        disabled={isDonationAnimating}
                        className="flex-1 py-3 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        <Lock className="w-5 h-5" /> Complete Donation
                      </motion.button>
                      </div>

                      <div className="text-center text-sm text-muted-foreground">
                        <Lock className="w-4 h-4 inline-block mr-2" />
                        Secure payment • Your data is protected
                      </div>
                    </motion.div>
                  )}

                  {/* SUCCESS STATE */}
                  {step === 'success' && (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-card rounded-2xl p-8 shadow-xl text-center"
                    >
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 0.6 }}
                        className="inline-block mb-6"
                      >
                        <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center">
                          <Heart className="w-10 h-10 text-accent" />
                        </div>
                      </motion.div>

                      <h2 className="text-3xl font-bold text-foreground mb-3">Thank You!</h2>
                      <p className="text-lg text-muted-foreground mb-8">
                        Your generous donation of <span className="font-bold text-accent">${getFinalAmount()}</span> will help empower youth and preserve our cultural heritage.
                      </p>

                      <div className="bg-muted/30 rounded-xl p-6 mb-8">
                        <p className="text-foreground mb-4">
                          We've sent a confirmation to <span className="font-semibold">{formData.email}</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Watch your inbox for updates on how your donation makes a difference.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex-1 py-3 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-all font-semibold flex items-center justify-center gap-2"
                        >
                          <Share2 className="w-5 h-5" /> Share Your Impact
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="flex-1 py-3 rounded-lg border-2 border-border text-foreground hover:border-accent transition-all font-semibold"
                        >
                          Learn More About Our Work
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}

        {/* Awaiting Mobile Money / hosted-checkout confirmation */}
        {step === 'awaiting' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto"
          >
            <div className="bg-card rounded-2xl p-10 shadow-xl text-center">
              <div className="inline-flex w-20 h-20 rounded-full bg-accent/10 items-center justify-center mb-6">
                <Smartphone className="w-10 h-10 text-accent" />
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-3">
                Check your phone
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                We sent a Mobile Money prompt to{' '}
                <span className="font-semibold text-foreground">{formData.phone}</span>.
                Open it and enter your PIN to complete the donation of{' '}
                <span className="font-semibold text-accent">${getFinalAmount()}</span>.
              </p>
              <div className="inline-flex items-center gap-2 text-muted-foreground mb-8">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Waiting for confirmation…</span>
              </div>
              <div className="bg-muted/40 rounded-xl p-4 text-sm text-muted-foreground text-left">
                <p className="mb-2"><strong>Didn't get the prompt?</strong></p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Make sure your phone has signal and isn't on Do Not Disturb.</li>
                  <li>Dial <code>*182*7*1#</code> (MTN) or <code>*500#</code> (Airtel) to check pending requests.</li>
                  <li>This window will update automatically once you approve.</li>
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {/* Failed / timeout state */}
        {step === 'failed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto"
          >
            <div className="bg-card rounded-2xl p-10 shadow-xl text-center">
              <div className="inline-flex w-20 h-20 rounded-full bg-destructive/10 items-center justify-center mb-6">
                <AlertCircle className="w-10 h-10 text-destructive" />
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-3">
                Donation not completed
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                {paymentError ?? 'Something went wrong. Please try again.'}
              </p>
              <button
                onClick={retryDonation}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 font-semibold"
              >
                <ArrowRight className="w-4 h-4" /> Try again
              </button>
            </div>
          </motion.div>
        )}

        {/* Success Page - Full Width */}
        {step === 'success' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-start">
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-card rounded-3xl p-8 shadow-xl mb-8"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                    <div>
                      <p className="text-sm uppercase tracking-[0.24em] text-accent font-semibold mb-2">Impact milestone</p>
                      <h2 className="text-4xl font-bold text-foreground">The Agaseke is complete</h2>
                      <p className="mt-4 text-base text-muted-foreground">
                        Your contribution helped fill the basket, weaving energy, community and culture into a radiant outcome.
                      </p>
                    </div>
                    <div className="rounded-full bg-accent/10 text-accent px-4 py-2 text-sm font-semibold">Full impact</div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="rounded-2xl border border-border/70 bg-background/80 p-5">
                      <p className="text-sm text-muted-foreground">Donation</p>
                      <p className="text-2xl font-bold text-foreground">${getFinalAmount()}</p>
                    </div>
                    <div className="rounded-2xl border border-border/70 bg-background/80 p-5">
                      <p className="text-sm text-muted-foreground">Donor</p>
                      <p className="text-2xl font-bold text-foreground">{formData.anonymous ? 'Anonymous' : formData.fullName}</p>
                    </div>
                  </div>
                </motion.div>

                <AgasekeImpact amount={amount} stage="success" />
              </div>

              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-card rounded-3xl p-8 shadow-xl"
                >
                  <h3 className="text-2xl font-semibold text-foreground mb-4">Impact ripple</h3>
                  <p className="text-muted-foreground mb-5">
                    Everyone following this page now sees the Agaseke glow with new momentum. Your gift has triggered a ripple of pride and progress.
                  </p>
                  <ul className="space-y-4 text-sm text-foreground">
                    <li>• The Agaseke is now woven with bright cultural threads.</li>
                    <li>• Local youth programs receive new resources.</li>
                    <li>• Community celebration and advocacy grow stronger.</li>
                  </ul>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-accent/5 rounded-3xl p-6"
                >
                  <p className="text-sm font-semibold text-accent mb-3">Share the story</p>
                  <p className="text-muted-foreground text-sm">
                    Invite others to add their own thread to the Agaseke of impact. Every donation brings this woven story closer to full cultural celebration.
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Trust Footer */}
      <div className="bg-primary/5 py-12 px-4 sm:px-6 lg:px-8 mt-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-3 gap-8 text-center">
            {[
              { icon: '🔒', title: 'Secure Payments', desc: 'Bank-level encryption' },
              { icon: '📋', title: 'Transparent', desc: '100% of funds go to impact' },
              { icon: '🤝', title: 'Trusted Partner', desc: 'Official Rwandan NGO' }
            ].map((item, i) => (
              <div key={i}>
                <div className="text-3xl mb-2">{item.icon}</div>
                <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
