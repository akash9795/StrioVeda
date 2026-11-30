import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding STRIOVEDA PostgreSQL database...");

  // 1. Users (Admin + Demo Member)
  const adminPhones = (process.env.ADMIN_PHONES || "+919999999999")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  for (const phone of adminPhones) {
    await prisma.user.upsert({
      where: { phone },
      update: { role: "ADMIN", status: "ACTIVE", isProfileComplete: true },
      create: {
        phone,
        fullName: "STRIOVEDA Admin",
        email: "admin@strioveda.com",
        age: 32,
        gender: "Female",
        healthGoals: ["Holistic Management"],
        role: "ADMIN",
        status: "ACTIVE",
        isProfileComplete: true,
      },
    });
  }

  const demoUser = await prisma.user.upsert({
    where: { phone: "+919876543210" },
    update: {},
    create: {
      phone: "+919876543210",
      fullName: "Aarohi Sharma",
      email: "aarohi@example.com",
      age: 29,
      gender: "Female",
      healthGoals: ["PCOS/PCOD Wellness", "Yoga & Meditation"],
      role: "USER",
      status: "ACTIVE",
      isProfileComplete: true,
    },
  });

  // 2. Experts
  const expertsData = [
    {
      slug: "dr-ananya-deshmukh",
      name: "Dr. Ananya Deshmukh",
      roleType: "NUTRITIONIST" as const,
      title: "Lead Clinical Nutritionist & Hormonal Diet Specialist",
      qualifications: "M.Sc. Clinical Nutrition, Registered Dietitian (RD)",
      experienceYears: 9,
      specializations: [
        "PCOS Nutrition",
        "Thyroid Diet Care",
        "Indian Home-Meal Planning",
      ],
      bio: "Ananya has guided over 4,500 women toward hormonal equilibrium using practical, kitchen-friendly Indian meals without crash dieting.",
      languages: ["English", "Hindi", "Marathi"],
      availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      availableSlots: ["09:30 AM", "11:30 AM", "04:00 PM", "06:30 PM"],
      consultationFeeInr: 799,
      imageUrl: "/images/expert-consultation.jpg",
    },
    {
      slug: "meera-iyer",
      name: "Meera Iyer",
      roleType: "NUTRITIONIST" as const,
      title: "Senior Therapeutic Dietitian",
      qualifications: "M.Sc. Food & Nutrition, Certified Diabetes & Gut Educator",
      experienceYears: 7,
      specializations: [
        "Weight Management",
        "Postpartum Recovery Diet",
        "Gut & Metabolic Health",
      ],
      bio: "Meera builds warm, sustainable nutrition frameworks tailored to busy professionals, new mothers, and South & North Indian households.",
      languages: ["English", "Tamil", "Hindi"],
      availableDays: ["Mon", "Tue", "Thu", "Fri", "Sat"],
      availableSlots: ["10:00 AM", "12:30 PM", "05:00 PM", "07:00 PM"],
      consultationFeeInr: 699,
      imageUrl: "/images/nutrition-bowl.jpg",
    },
    {
      slug: "riya-kapoor",
      name: "Riya Kapoor",
      roleType: "FITNESS_TRAINER" as const,
      title: "Women's Strength & Postpartum Rehab Coach",
      qualifications:
        "ACE Certified Personal Trainer, Pre & Postnatal Corrective Specialist",
      experienceYears: 8,
      specializations: [
        "Strength Training",
        "Postpartum Core & Pelvic Rehab",
        "Cardio Conditioning",
      ],
      bio: "Riya empowers women to build functional strength, bone density, and confident posture from home with progressive, joint-safe programming.",
      languages: ["English", "Hindi", "Punjabi"],
      availableDays: ["Mon", "Tue", "Wed", "Fri", "Sat"],
      availableSlots: ["07:00 AM", "08:30 AM", "05:30 PM", "07:00 PM"],
      consultationFeeInr: 649,
      imageUrl: "/images/fitness-strength.jpg",
    },
    {
      slug: "kavya-nair",
      name: "Kavya Nair",
      roleType: "FITNESS_TRAINER" as const,
      title: "Yoga, Dance Fitness & Mobility Instructor",
      qualifications: "RYT-500 Yoga Alliance, Certified Dance Fitness Choreographer",
      experienceYears: 6,
      specializations: [
        "Hormonal Yoga",
        "Dance Fitness",
        "Mobility & Flexibility",
      ],
      bio: "Kavya blends therapeutic Hatha flows with joyful cardio dance sessions so consistency feels energizing rather than exhausting.",
      languages: ["English", "Malayalam", "Hindi"],
      availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      availableSlots: ["06:30 AM", "08:00 AM", "06:00 PM", "07:30 PM"],
      consultationFeeInr: 599,
      imageUrl: "/images/program-yoga.jpg",
    },
    {
      slug: "dr-nandini-verma",
      name: "Dr. Nandini Verma",
      roleType: "WELLNESS_COACH" as const,
      title: "Holistic Women's Lifestyle & Mind-Body Coach",
      qualifications:
        "BAMS, Certified Mindfulness & Stress Physiology Practitioner",
      experienceYears: 11,
      specializations: [
        "Stress & Cortisol Balance",
        "Meditation & Breathwork",
        "Sustainable Habit Design",
      ],
      bio: "Dr. Nandini integrates restorative breathwork, sleep hygiene, and rhythmic daily routines to help women calm burnout and reclaim energy.",
      languages: ["English", "Hindi"],
      availableDays: ["Tue", "Wed", "Thu", "Sat"],
      availableSlots: ["10:30 AM", "03:00 PM", "05:30 PM"],
      consultationFeeInr: 899,
      imageUrl: "/images/program-hormonal.jpg",
    },
  ];

  const expertMap = new Map<string, string>();
  for (const exp of expertsData) {
    const record = await prisma.expert.upsert({
      where: { slug: exp.slug },
      update: exp,
      create: exp,
    });
    expertMap.set(exp.slug, record.id);
  }

  // 3. Eight Core Wellness Programs
  const programsData = [
    {
      slug: "pcos-pcod-wellness",
      title: "PCOS / PCOD Wellness",
      category: "Hormonal Care",
      tagline: "Restore cycle regularity, metabolic balance, and calm skin & energy.",
      description:
        "A structured 12-week doctor-and-dietitian-guided program built specifically for Indian women navigating PCOS/PCOD. Combines low-glycemic home meals, insulin-sensitizing strength & yoga sessions, and bi-weekly symptom tracking.",
      benefits: [
        "Supports regular menstrual cycles and ovulation balance",
        "Reduces bloating, fatigue, and afternoon sugar cravings",
        "Low-impact strength & hormonal yoga tailored to cortisol control",
        "Bi-weekly 1-on-1 reviews with your dedicated nutritionist",
      ],
      durationLabel: "12 Weeks",
      durationWeeks: 12,
      suitableFor: [
        "Women managing irregular cycles or PCOS/PCOD",
        "Those experiencing stubborn weight or insulin resistance",
        "Beginners seeking gentle yet effective workouts",
      ],
      inclusions: [
        "Personalized PCOS-friendly Indian meal plan",
        "4 live weekly yoga & low-impact strength classes",
        "Bi-weekly 1-on-1 dietitian check-ins",
        "Cycle & symptom progress workbook",
      ],
      priceInr: 6999,
      compareAtPriceInr: 9999,
      imageUrl: "/images/program-hormonal.jpg",
      isFeatured: true,
      sortOrder: 1,
      expertId: expertMap.get("dr-ananya-deshmukh")!,
    },
    {
      slug: "weight-management",
      title: "Weight Management",
      category: "Sustainable Fat Loss",
      tagline: "Lose inches sustainably with real home-cooked meals and structured movement.",
      description:
        "No starvation, no extreme detoxes. Our 12-week holistic weight management program pairs satisfying portion-balanced meals with progressive strength and cardio sessions designed around your work and family schedule.",
      benefits: [
        "Steady fat loss while preserving lean muscle tone",
        "Flexible Indian & global recipe swaps for busy weekdays",
        "Weekly habit check-ins to prevent plateaus",
        "Includes access to live morning and evening group classes",
      ],
      durationLabel: "12 Weeks",
      durationWeeks: 12,
      suitableFor: [
        "Women aiming for healthy, sustainable fat loss",
        "Working professionals needing 30–40 min routines",
        "Anyone tired of rebound crash diets",
      ],
      inclusions: [
        "Custom calorie-balanced weekly diet charts",
        "Unlimited live Cardio, Strength & Dance Fitness classes",
        "Weekly coach accountability check-in",
        "Grocery & meal-prep checklist",
      ],
      priceInr: 5999,
      compareAtPriceInr: 8499,
      imageUrl: "/images/hero-wellness.jpg",
      isFeatured: true,
      sortOrder: 2,
      expertId: expertMap.get("meera-iyer")!,
    },
    {
      slug: "thyroid-wellness",
      title: "Thyroid Wellness",
      category: "Endocrine Support",
      tagline: "Boost daily vitality, metabolism, and warmth with thyroid-smart nutrition.",
      description:
        "Designed for hypothyroid and Hashimoto's support alongside your medical care. Focuses on micronutrient-dense meals, medication-timing meal guidance, and fatigue-friendly strength & mobility.",
      benefits: [
        "Improves morning energy and reduces brain fog",
        "Selenium, zinc, and iodine-mindful Indian meal planning",
        "Joint-friendly strength routines to support healthy metabolism",
        "Dedicated check-ins that adapt to your energy levels",
      ],
      durationLabel: "12 Weeks",
      durationWeeks: 12,
      suitableFor: [
        "Women managing hypothyroidism or sluggish metabolism",
        "Those experiencing persistent fatigue or hair fall",
        "Women seeking structured, low-stress daily routines",
      ],
      inclusions: [
        "Thyroid-supportive nutrition roadmap",
        "Medication & breakfast timing guide",
        "3x/week guided low-impact fitness & yoga",
        "2x/month clinical dietitian review",
      ],
      priceInr: 6499,
      compareAtPriceInr: 8999,
      imageUrl: "/images/nutrition-bowl.jpg",
      isFeatured: true,
      sortOrder: 3,
      expertId: expertMap.get("dr-ananya-deshmukh")!,
    },
    {
      slug: "postpartum-fitness",
      title: "Postpartum Fitness",
      category: "Maternal Recovery",
      tagline: "Rebuild core strength, pelvic stability, and energy gently after childbirth.",
      description:
        "A safe, progressive 10-week recovery program led by certified postnatal specialists. Helps new mothers heal diastasis recti, ease back/neck tension, and nourish themselves—including lactation-safe meal guidance.",
      benefits: [
        "Safe deep-core and pelvic floor restoration",
        "Relieves upper-back and shoulder stiffness from nursing/carrying",
        "Lactation-friendly high-protein & iron-rich meal plans",
        "Flexible 25-minute sessions suited for nap-time schedules",
      ],
      durationLabel: "10 Weeks",
      durationWeeks: 10,
      suitableFor: [
        "New mothers (6+ weeks normal / 10+ weeks C-section post medical clearance)",
        "Mothers rebuilding core stability and posture",
        "Women looking for nourishing postnatal recovery meals",
      ],
      inclusions: [
        "Postnatal core & pelvic floor guided classes",
        "Lactation-safe nutrition & recovery plan",
        "1-on-1 posture & diastasis check-in",
        "Gentle guided breathwork for sleep restoration",
      ],
      priceInr: 5499,
      compareAtPriceInr: 7999,
      imageUrl: "/images/program-hormonal.jpg",
      isFeatured: true,
      sortOrder: 4,
      expertId: expertMap.get("riya-kapoor")!,
    },
    {
      slug: "womens-strength-training",
      title: "Women's Strength Training",
      category: "Strength & Tone",
      tagline: "Build lean strength, bone density, and lasting stamina from home.",
      description:
        "An empowering 8-week progressive resistance program tailored to women's biomechanics. Using simple dumbbells or resistance bands, build sculpted upper and lower body strength with live form coaching.",
      benefits: [
        "Improves posture, joint resilience, and metabolic rate",
        "Live coach feedback on squat, hinge, and press form",
        "Protein-optimized vegetarian & non-veg meal support",
        "Tracks measurable strength milestones every 2 weeks",
      ],
      durationLabel: "8 Weeks",
      durationWeeks: 8,
      suitableFor: [
        "Women wanting toned strength without bulky gyms",
        "Beginners to intermediate lifters exercising at home",
        "Women 30+ prioritizing bone & muscle health",
      ],
      inclusions: [
        "4 live coach-led strength sessions weekly",
        "Progressive 8-week dumbbell/bodyweight tracker",
        "Protein-rich daily meal framework",
        "Mobility warm-up & cooldown sequences",
      ],
      priceInr: 4499,
      compareAtPriceInr: 6499,
      imageUrl: "/images/fitness-strength.jpg",
      isFeatured: false,
      sortOrder: 5,
      expertId: expertMap.get("riya-kapoor")!,
    },
    {
      slug: "yoga-and-meditation",
      title: "Yoga & Meditation",
      category: "Mind & Body",
      tagline: "Cultivate flexibility, calm nerves, and restful sleep every single day.",
      description:
        "A serene 8-week blend of classical Hatha & Vinyasa yoga, pranayama breathwork, and guided evening meditation designed to lower everyday stress and restore physical fluidity.",
      benefits: [
        "Releases neck, hip, and lower-back desk tension",
        "Calms anxious thoughts and supports deeper sleep",
        "Builds balance, spinal mobility, and breath awareness",
        "Morning energizing & evening restorative options",
      ],
      durationLabel: "8 Weeks",
      durationWeeks: 8,
      suitableFor: [
        "Women dealing with work stress or poor sleep",
        "Beginners wanting gentle daily movement",
        "Anyone seeking mindful flexibility & inner stillness",
      ],
      inclusions: [
        "Daily Mon–Fri live Yoga & Meditation slots",
        "Guided pranayama & sleep wind-down audio library",
        "Personal flexibility progression checklist",
        "1 wellness coach lifestyle review",
      ],
      priceInr: 3999,
      compareAtPriceInr: 5499,
      imageUrl: "/images/program-yoga.jpg",
      isFeatured: false,
      sortOrder: 6,
      expertId: expertMap.get("kavya-nair")!,
    },
    {
      slug: "general-fitness",
      title: "General Fitness",
      category: "Everyday Active",
      tagline: "Stay consistent with joyful cardio, dance, mobility, and balanced habits.",
      description:
        "Your all-round 8-week wellness foundation combining energizing dance fitness, light strength, mobility stretches, and clean eating habits so staying active becomes effortless.",
      benefits: [
        "Prevents workout boredom with rotating class styles",
        "Boosts cardiovascular endurance and mood",
        "Includes beginner-friendly modifications in every class",
        "Builds a reliable 30-minute daily movement habit",
      ],
      durationLabel: "8 Weeks",
      durationWeeks: 8,
      suitableFor: [
        "Women restarting fitness after a break",
        "Anyone wanting variety across dance, yoga, and toning",
        "Busy homemakers and professionals",
      ],
      inclusions: [
        "Access to Cardio, Dance & Mobility live batches",
        "Balanced everyday meal guidelines",
        "Monthly coach check-in",
        "Habit consistency tracker",
      ],
      priceInr: 3499,
      compareAtPriceInr: 4999,
      imageUrl: "/images/fitness-strength.jpg",
      isFeatured: false,
      sortOrder: 7,
      expertId: expertMap.get("kavya-nair")!,
    },
    {
      slug: "nutrition-and-diet-planning",
      title: "Nutrition & Diet Planning",
      category: "Clinical Nutrition",
      tagline: "1-on-1 curated weekly diet charts crafted by certified women's dietitians.",
      description:
        "Work directly with a dedicated clinical nutritionist over 8 weeks to transform your relationship with food. Tailored to your blood reports, regional palate, cooking time, and health goals.",
      benefits: [
        "100% human-curated meal plans adapted weekly",
        "Covers veg, eggetarian, vegan, and non-veg preferences",
        "Includes restaurant & travel eating guides",
        "Addresses bloating, low iron, B12, and energy dips",
      ],
      durationLabel: "8 Weeks",
      durationWeeks: 8,
      suitableFor: [
        "Women seeking structured nutritional guidance without workouts",
        "Those managing deficiencies, digestion, or weight plateaus",
        "Brides-to-be and busy professionals",
      ],
      inclusions: [
        "Initial 45-min 1-on-1 nutrition assessment",
        "4 bi-weekly updated personalized meal plans",
        "Weekly WhatsApp/portal dietitian review",
        "25+ curated STRIOVEDA wholesome recipes",
      ],
      priceInr: 4999,
      compareAtPriceInr: 6999,
      imageUrl: "/images/nutrition-bowl.jpg",
      isFeatured: false,
      sortOrder: 8,
      expertId: expertMap.get("meera-iyer")!,
    },
  ];

  for (const prog of programsData) {
    await prisma.wellnessProgram.upsert({
      where: { slug: prog.slug },
      update: prog,
      create: prog,
    });
  }

  // 4. Fitness Classes across all 6 required categories
  const classesData = [
    {
      slug: "hormonal-balance-yoga",
      title: "Hormonal Balance Morning Yoga",
      category: "Yoga",
      description:
        "A mindful 45-minute Hatha & restorative vinyasa flow focused on pelvic circulation, gentle twists, and cortisol regulation for women.",
      benefits: [
        "Eases menstrual cramps and lower-back stiffness",
        "Improves flexibility and morning calm",
        "Breath-paced postures suitable for all ages",
      ],
      durationMinutes: 45,
      difficulty: "All Levels",
      scheduleDays: "Mon – Fri",
      timeSlots: ["06:30 AM", "08:00 AM", "06:00 PM"],
      capacity: 30,
      enrolledCount: 12,
      priceInr: 1299,
      compareAtPriceInr: 1799,
      imageUrl: "/images/program-yoga.jpg",
      isFeatured: true,
      expertId: expertMap.get("kavya-nair")!,
    },
    {
      slug: "womens-sculpt-strength",
      title: "Women's Core & Sculpt Strength",
      category: "Strength Training",
      description:
        "Targeted resistance training using light dumbbells and bodyweight to tone arms, glutes, and deep core while protecting joints.",
      benefits: [
        "Builds lean muscle and boosts resting metabolism",
        "Corrects desk posture and strengthens lower back",
        "Real-time form cues from certified female trainer",
      ],
      durationMinutes: 45,
      difficulty: "Beginner to Intermediate",
      scheduleDays: "Mon, Wed, Fri, Sat",
      timeSlots: ["07:00 AM", "05:30 PM", "07:00 PM"],
      capacity: 25,
      enrolledCount: 14,
      priceInr: 1499,
      compareAtPriceInr: 1999,
      imageUrl: "/images/fitness-strength.jpg",
      isFeatured: true,
      expertId: expertMap.get("riya-kapoor")!,
    },
    {
      slug: "low-impact-cardio-burn",
      title: "Low-Impact Cardio & Endurance",
      category: "Cardio",
      description:
        "Knee-friendly, high-energy interval circuits engineered to elevate heart rate, improve stamina, and burn calories without jumping strain.",
      benefits: [
        "High calorie burn with zero joint impact",
        "Boosts cardiovascular stamina in 35 minutes",
        "Great for PCOS and weight-care journeys",
      ],
      durationMinutes: 35,
      difficulty: "Beginner",
      scheduleDays: "Mon – Fri",
      timeSlots: ["07:30 AM", "06:30 PM"],
      capacity: 30,
      enrolledCount: 18,
      priceInr: 1199,
      compareAtPriceInr: 1699,
      imageUrl: "/images/hero-wellness.jpg",
      isFeatured: true,
      expertId: expertMap.get("riya-kapoor")!,
    },
    {
      slug: "bollywood-zumba-dance-fitness",
      title: "Rhythm & Joy Dance Fitness",
      category: "Dance Fitness",
      description:
        "Upbeat Bollywood, Bhangra, and Latin-inspired cardio dance workout that makes 45 minutes fly by with smiles and sweat.",
      benefits: [
        "Burns 350–450 kcal per session joyfully",
        "Lifts mood and relieves end-of-day stress",
        "No prior dance background needed",
      ],
      durationMinutes: 45,
      difficulty: "All Levels",
      scheduleDays: "Mon – Fri",
      timeSlots: ["08:00 AM", "06:00 PM", "07:30 PM"],
      capacity: 35,
      enrolledCount: 21,
      priceInr: 1299,
      compareAtPriceInr: 1899,
      imageUrl: "/images/fitness-strength.jpg",
      isFeatured: true,
      expertId: expertMap.get("kavya-nair")!,
    },
    {
      slug: "guided-evening-meditation",
      title: "Restorative Breathwork & Meditation",
      category: "Meditation",
      description:
        "Unwind your nervous system with 30 minutes of box breathing, Yoga Nidra, and guided body-scan meditation for deep sleep.",
      benefits: [
        "Lowers evening stress and racing thoughts",
        "Supports deeper, uninterrupted sleep quality",
        "Gentle seated or lying-down practice",
      ],
      durationMinutes: 30,
      difficulty: "All Levels",
      scheduleDays: "Tue, Thu, Sat",
      timeSlots: ["08:30 PM", "09:15 PM"],
      capacity: 40,
      enrolledCount: 15,
      priceInr: 999,
      compareAtPriceInr: 1499,
      imageUrl: "/images/program-hormonal.jpg",
      isFeatured: false,
      expertId: expertMap.get("dr-nandini-verma")!,
    },
    {
      slug: "posture-mobility-flexibility",
      title: "Desk-Relief Mobility & Flexibility",
      category: "Mobility & Flexibility",
      description:
        "Open tight hips, hamstrings, and shoulders with active stretching and joint-lubricating flows ideal for working women.",
      benefits: [
        "Relieves neck, shoulder, and hip tightness",
        "Improves range of motion for daily workouts",
        "Leaves your body feeling light and aligned",
      ],
      durationMinutes: 40,
      difficulty: "All Levels",
      scheduleDays: "Mon, Wed, Fri",
      timeSlots: ["08:30 AM", "05:00 PM"],
      capacity: 25,
      enrolledCount: 9,
      priceInr: 1099,
      compareAtPriceInr: 1599,
      imageUrl: "/images/program-yoga.jpg",
      isFeatured: false,
      expertId: expertMap.get("kavya-nair")!,
    },
  ];

  for (const cls of classesData) {
    await prisma.fitnessClass.upsert({
      where: { slug: cls.slug },
      update: cls,
      create: cls,
    });
  }

  // 5. Nutrition & Diet Plans
  const nutritionData = [
    {
      slug: "personalized-diet-plan",
      title: "Personalized Everyday Diet Plan",
      focusArea: "Personalized Nutrition",
      description:
        "A completely tailored 4-week nutrition blueprint created by your assigned dietitian around your favorite home foods, schedule, and nutrient needs.",
      highlights: [
        "1-on-1 45-minute nutritionist onboarding call",
        "Weekly customized meal chart & portion guide",
        "Smart swap list for dining out and festivals",
      ],
      mealStructure: {
        morning: "Warm soaked seeds / herbal infusion",
        breakfast: "Protein-rich Indian breakfast (moong chilla / oats upma / eggs)",
        lunch: "Balanced thali with millet roti, dal/paneer, seasonal sabzi & salad",
        evening: "Roasted makhana or fruit + nuts",
        dinner: "Light easy-to-digest soup, bowl, or stir-fry by 8 PM",
      },
      durationWeeks: 4,
      priceInr: 2499,
      compareAtPriceInr: 3499,
      includesConsultation: true,
      imageUrl: "/images/nutrition-bowl.jpg",
      expertId: expertMap.get("meera-iyer")!,
    },
    {
      slug: "weight-management-nutrition",
      title: "Sustainable Weight Management Diet",
      focusArea: "Weight Management",
      description:
        "A satisfying calorie-smart Indian meal plan that targets stubborn fat loss without starving, preserving hair, skin, and daily stamina.",
      highlights: [
        "High-satiety fiber & protein combinations",
        "Weekly check-in with nutritionist adjustments",
        "Cravings & hydration habit tracker",
      ],
      mealStructure: {
        morning: "Jeera / cinnamon water + 5 soaked almonds",
        breakfast: "High-protein besan toast or Greek yogurt bowl",
        lunch: "Portion-controlled brown rice/jowar bhakri + protein curry + kachumber",
        evening: "Green tea + spiced chana",
        dinner: "Grilled paneer/tofu or lentil vegetable bowl",
      },
      durationWeeks: 8,
      priceInr: 3999,
      compareAtPriceInr: 5499,
      includesConsultation: true,
      imageUrl: "/images/nutrition-bowl.jpg",
      expertId: expertMap.get("meera-iyer")!,
    },
    {
      slug: "pcos-friendly-nutrition",
      title: "PCOS-Friendly Hormone Balance Diet",
      focusArea: "PCOS Nutrition",
      description:
        "Anti-inflammatory, low-glycemic meal programming curated by clinical nutritionists to support insulin sensitivity and cycle rhythm.",
      highlights: [
        "Seed-cycling & anti-inflammatory spice guidance",
        "Dairy/gluten sensitivity assessment by your dietitian",
        "2 bi-weekly 1-on-1 clinical nutrition consultations",
      ],
      mealStructure: {
        morning: "Spearmint or methi seed infusion + walnuts",
        breakfast: "Low-GI millet dosa or chia-protein pudding",
        lunch: "Quinoa/multigrain roti + palak paneer/fish + fermented pickle",
        evening: "Pumpkin & sunflower seed mix + buttermilk",
        dinner: "Warm vegetable khichdi with ghee & sautéed greens",
      },
      durationWeeks: 8,
      priceInr: 4499,
      compareAtPriceInr: 5999,
      includesConsultation: true,
      imageUrl: "/images/expert-consultation.jpg",
      expertId: expertMap.get("dr-ananya-deshmukh")!,
    },
    {
      slug: "thyroid-focused-nutrition",
      title: "Thyroid-Focused Metabolic Nutrition",
      focusArea: "Thyroid Care",
      description:
        "Nutrient-dense meal planning focusing on selenium, zinc, iron, and proper spacing around morning thyroid medication.",
      highlights: [
        "Medication-to-breakfast timing optimization",
        "Gut-friendly cooked cruciferous prep guidelines",
        "Bi-weekly follow-up with Dr. Ananya's team",
      ],
      mealStructure: {
        morning: "Thyroid medication spacing (45–60 mins gap) + Brazil nuts",
        breakfast: "Moong dal cheela with mint chutney or vegetable poha with peanuts",
        lunch: "Ragi/wheat phulka + lentil stew + roasted beetroot salad",
        evening: "Coconut water or roasted seeds",
        dinner: "Light vegetable dalia or grilled protein & steamed veggies",
      },
      durationWeeks: 8,
      priceInr: 4299,
      compareAtPriceInr: 5799,
      includesConsultation: true,
      imageUrl: "/images/nutrition-bowl.jpg",
      expertId: expertMap.get("dr-ananya-deshmukh")!,
    },
  ];

  for (const plan of nutritionData) {
    await prisma.nutritionPlan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan,
    });
  }

  // 6. Pricing & Subscription Plans (Configurable from Admin Panel)
  const pricingData = [
    {
      slug: "monthly-wellness-pass",
      name: "Monthly Starter Pass",
      billingCycle: "MONTHLY" as const,
      durationDays: 30,
      priceInr: 1499,
      compareAtPriceInr: 2199,
      badgeText: "Flexible Start",
      description:
        "Ideal for testing your rhythm with unlimited live fitness classes and an introductory dietitian consultation.",
      inclusions: [
        "Unlimited Mon–Fri live fitness & yoga classes",
        "1 personalized starter diet guide",
        "1 expert consultation session",
        "Access to STRIOVEDA member dashboard",
      ],
      isRecommended: false,
      sortOrder: 1,
    },
    {
      slug: "quarterly-balance-plan",
      name: "Quarterly Balance Plan",
      billingCycle: "QUARTERLY" as const,
      durationDays: 90,
      priceInr: 3699,
      compareAtPriceInr: 5499,
      badgeText: "Most Popular",
      description:
        "Our signature 90-day holistic wellness membership combining fitness classes, tailored nutrition, and regular check-ins.",
      inclusions: [
        "Unlimited live Yoga, Strength, Dance & Cardio classes",
        "1 full 12-week Wellness Program of your choice",
        "Monthly 1-on-1 nutritionist updates",
        "Priority consultation slot booking",
      ],
      isRecommended: true,
      sortOrder: 2,
    },
    {
      slug: "half-yearly-transformation",
      name: "Half-Yearly Harmony Plan",
      billingCycle: "HALF_YEARLY" as const,
      durationDays: 180,
      priceInr: 6499,
      compareAtPriceInr: 9999,
      badgeText: "Best Value",
      description:
        "Six months of deep hormonal, strength, and lifestyle consistency with dedicated expert coaching.",
      inclusions: [
        "All-access live classes across 6 categories",
        "Up to 2 specialized Wellness Programs included",
        "Bi-weekly nutritionist & wellness coach check-ins",
        "Pause membership up to 14 days for travel",
      ],
      isRecommended: false,
      sortOrder: 3,
    },
    {
      slug: "annual-holistic-circle",
      name: "Annual Holistic Circle",
      billingCycle: "ANNUAL" as const,
      durationDays: 365,
      priceInr: 10999,
      compareAtPriceInr: 17999,
      badgeText: "Save 39%",
      description:
        "Year-round women's health stewardship covering seasonal diet adaptations, all classes, and priority expert care.",
      inclusions: [
        "365 days unlimited access to every live class batch",
        "All 8 Wellness Programs unlocked throughout the year",
        "24 1-on-1 expert consultations per year",
        "Dedicated care coordinator & pause flexibility",
      ],
      isRecommended: false,
      sortOrder: 4,
    },
  ];

  for (const pp of pricingData) {
    await prisma.pricingPlan.upsert({
      where: { slug: pp.slug },
      update: pp,
      create: pp,
    });
  }

  // 7. Coupons
  await prisma.coupon.upsert({
    where: { code: "STRIO10" },
    update: {},
    create: {
      code: "STRIO10",
      description: "10% off on all wellness programs & memberships (up to ₹1,000)",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderInr: 999,
      maxDiscountInr: 1000,
      usageLimit: 500,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "WELCOME500" },
    update: {},
    create: {
      code: "WELCOME500",
      description: "Flat ₹500 off on orders above ₹2,499",
      discountType: "FLAT",
      discountValue: 500,
      minOrderInr: 2499,
      usageLimit: 500,
      isActive: true,
    },
  });

  // 8. Testimonials
  const existingTestimonials = await prisma.testimonial.count();
  if (existingTestimonials === 0) {
    await prisma.testimonial.createMany({
      data: [
        {
          authorName: "Sneha Kulkarni",
          authorCity: "Pune",
          programTag: "PCOS / PCOD Wellness",
          quote:
            "After two years of irregular cycles and frustrating crash diets, Dr. Ananya's Indian meal charts and morning hormonal yoga helped me regulate my cycle within 10 weeks.",
          rating: 5,
          resultMetric: "Regularized cycles & -6 kg in 12 weeks",
          isFeatured: true,
          isPublished: true,
        },
        {
          authorName: "Priyanka Malhotra",
          authorCity: "Bengaluru",
          programTag: "Postpartum Fitness",
          quote:
            "Riya's 25-minute postnatal strength batches fit right into my baby's nap window. My lower back pain disappeared and I finally feel strong in my body again.",
          rating: 5,
          resultMetric: "Core restored & pain-free posture",
          isFeatured: true,
          isPublished: true,
        },
        {
          authorName: "Divya Menon",
          authorCity: "Kochi",
          programTag: "Thyroid Wellness",
          quote:
            "I never realized how my morning tea and thyroid pill timing affected my energy. Meera adjusted my South Indian meals gently and my afternoon slump vanished.",
          rating: 5,
          resultMetric: "Steady energy & -4.5 inches waist",
          isFeatured: true,
          isPublished: true,
        },
        {
          authorName: "Neha Agarwal",
          authorCity: "Gurugram",
          programTag: "Dance Fitness & Yoga",
          quote:
            "Kavya's evening Bollywood dance classes are the highlight of my workday. It doesn't feel like a chore—I've stayed consistent for 5 months straight.",
          rating: 5,
          resultMetric: "90+ live classes completed",
          isFeatured: true,
          isPublished: true,
        },
      ],
    });
  }

  // 9. FAQs
  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "What types of women's wellness programs does STRIOVEDA offer?",
          answer:
            "STRIOVEDA offers 8 specialized, expert-guided programs covering Weight Management, PCOS/PCOD Wellness, Thyroid Wellness, Postpartum Fitness, Women's Strength Training, Yoga & Meditation, General Fitness, and 1-on-1 Nutrition & Diet Planning.",
          category: "Programs",
          sortOrder: 1,
          isPublished: true,
        },
        {
          question: "Are the diet plans customized to Indian home cooking?",
          answer:
            "Yes! Every diet plan is crafted by a certified human nutritionist around your regional cuisine (North, South, East, or West Indian), dietary preference (vegetarian, eggetarian, vegan, or non-vegetarian), and household routine.",
          category: "Nutrition",
          sortOrder: 2,
          isPublished: true,
        },
        {
          question: "How do I log in or register on STRIOVEDA?",
          answer:
            "STRIOVEDA uses fast, password-free OTP verification on your mobile number. Simply enter your mobile number, verify the 6-digit SMS OTP, and complete your basic wellness profile if you are joining for the first time.",
          category: "Account",
          sortOrder: 3,
          isPublished: true,
        },
        {
          question: "Can I choose flexible timings for live fitness classes?",
          answer:
            "Absolutely. Our live Yoga, Strength, Cardio, Dance Fitness, Meditation, and Mobility classes run across multiple morning and evening slots from Monday through Saturday so you can book slots that suit your calendar.",
          category: "Fitness Classes",
          sortOrder: 4,
          isPublished: true,
        },
        {
          question: "Can I cancel or reschedule a booked class or consultation?",
          answer:
            "Yes. From your STRIOVEDA User Dashboard under 'My Bookings', you can cancel eligible upcoming class or consultation bookings anytime before the session begins.",
          category: "Bookings & Payments",
          sortOrder: 5,
          isPublished: true,
        },
        {
          question: "How are online payments processed?",
          answer:
            "All payments are securely processed in INR via Razorpay supporting UPI, credit/debit cards, net banking, and wallets, with instant backend verification and order receipts inside your dashboard.",
          category: "Bookings & Payments",
          sortOrder: 6,
          isPublished: true,
        },
      ],
    });
  }

  // 10. Banners
  const existingBanners = await prisma.bannerOffer.count();
  if (existingBanners === 0) {
    await prisma.bannerOffer.createMany({
      data: [
        {
          title:
            "New Member Offer: Use code STRIO10 at checkout for 10% off any wellness program or membership",
          subtitle: "Guided by certified women's dietitians & coaches",
          badgeText: "LIMITED OFFER",
          ctaText: "View Plans",
          ctaLink: "/pricing",
          placement: "ANNOUNCEMENT_BAR",
          isActive: true,
        },
        {
          title: "Start Your 90-Day Holistic Wellness Journey",
          subtitle:
            "Personalized nutrition charts, live women-only classes, and 1-on-1 expert care in one serene portal.",
          badgeText: "WOMEN'S WELLNESS",
          ctaText: "Explore Programs",
          ctaLink: "/programs",
          placement: "HERO_PROMO",
          isActive: true,
        },
      ],
    });
  }

  // 11. Give demo user a sample notification & setting
  const notifCount = await prisma.notification.count({
    where: { userId: demoUser.id },
  });
  if (notifCount === 0) {
    await prisma.notification.create({
      data: {
        userId: demoUser.id,
        title: "Welcome to STRIOVEDA",
        message:
          "Explore our 8 specialized wellness programs or book a consultation with a certified women's dietitian.",
        type: "INFO",
      },
    });
  }

  await prisma.siteSetting.upsert({
    where: { key: "homepage_stats" },
    update: {},
    create: {
      key: "homepage_stats",
      value: {
        womenEmpowered: "50,000+",
        certifiedExperts: "120+",
        liveClassesMonthly: "1,800+",
        memberSatisfaction: "96%",
      },
    },
  });

  console.log("STRIOVEDA database seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
