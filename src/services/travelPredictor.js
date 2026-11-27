import { DESTINATIONS_CATALOG, DESTINATION_IMAGES } from '../data/destinationsData';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

export function getCurrentMonthShort() {
  return MONTHS[new Date().getMonth()];
}

export function normalizeMonth(rawMonth) {
  if (!rawMonth || !String(rawMonth).trim()) return getCurrentMonthShort();
  const s = String(rawMonth).trim().toLowerCase();
  const num = Number(s);
  if (Number.isInteger(num) && num >= 1 && num <= 12) {
    return MONTHS[num - 1];
  }
  const fullIdx = FULL_MONTHS.findIndex((m) => m.startsWith(s.slice(0, 3)));
  if (fullIdx !== -1) return MONTHS[fullIdx];
  return String(rawMonth).trim();
}

export function normalizeStyle(rawStyle) {
  const s = String(rawStyle || '').trim().toLowerCase();
  if (s.includes('lux') || s.includes('prem') || s.includes('5 star') || s.includes('5-star')) return 'luxury';
  if (s.includes('budg') || s.includes('cheap') || s.includes('back') || s.includes('econ')) return 'budget';
  return 'comfort';
}

export function normalizeInterests(rawInterests) {
  if (Array.isArray(rawInterests)) {
    return rawInterests.map((x) => String(x).trim()).filter(Boolean);
  }
  if (typeof rawInterests === 'string') {
    return rawInterests
      .split(/[,;/]+/)
      .map((x) => x.trim())
      .filter(Boolean);
  }
  return [];
}

export function resolveDestinationImage(name = '') {
  const lower = name.toLowerCase();
  const rules = [
    [['goa', 'palolem', 'baga'], DESTINATION_IMAGES.goa],
    [['kashmir', 'srinagar', 'gulmarg', 'pahalgam', 'dal lake'], DESTINATION_IMAGES.kashmir],
    [['kerala', 'munnar', 'alleppey', 'kochi'], DESTINATION_IMAGES.kerala],
    [['rajasthan', 'jaipur', 'udaipur', 'jodhpur', 'hawa mahal'], DESTINATION_IMAGES.rajasthan],
    [['himachal', 'manali', 'shimla', 'solang', 'dharamshala'], DESTINATION_IMAGES.himachal],
    [['ladakh', 'leh', 'pangong', 'nubra'], DESTINATION_IMAGES.ladakh],
    [['uttarakhand', 'rishikesh', 'nainital', 'mussoorie', 'haridwar'], DESTINATION_IMAGES.uttarakhand],
    [['andaman', 'havelock', 'port blair', 'radhanagar'], DESTINATION_IMAGES.andaman],
    [['varanasi', 'kashi', 'banaras'], DESTINATION_IMAGES.varanasi],
    [['coorg', 'mysuru', 'mysore', 'kodagu'], DESTINATION_IMAGES.coorg],
    [['darjeeling', 'sikkim', 'gangtok'], DESTINATION_IMAGES.darjeeling],
    [['meghalaya', 'shillong', 'cherrapunji', 'dawki'], DESTINATION_IMAGES.meghalaya],
    [['bali', 'ubud', 'seminyak', 'indonesia'], DESTINATION_IMAGES.bali],
    [['dubai', 'uae', 'abu dhabi', 'burj'], DESTINATION_IMAGES.dubai],
    [['paris', 'eiffel', 'france'], DESTINATION_IMAGES.paris],
    [['switzerland', 'zurich', 'interlaken', 'lucerne', 'zermatt', 'matterhorn'], DESTINATION_IMAGES.switzerland],
    [['singapore', 'marina bay', 'sentosa'], DESTINATION_IMAGES.singapore],
    [['thailand', 'bangkok', 'phuket', 'krabi'], DESTINATION_IMAGES.thailand],
    [['japan', 'tokyo', 'kyoto', 'fuji', 'osaka'], DESTINATION_IMAGES.japan],
    [['maldives', 'male', 'maafushi'], DESTINATION_IMAGES.maldives],
    [['italy', 'rome', 'florence', 'amalfi', 'venice', 'milan'], DESTINATION_IMAGES.italy],
    [['vietnam', 'hanoi', 'ha long', 'halong', 'da nang', 'hoi an'], DESTINATION_IMAGES.vietnam],
    [['london', 'edinburgh', 'uk', 'united kingdom', 'britain', 'scotland'], DESTINATION_IMAGES.london],
    [['new york', 'nyc', 'manhattan', 'brooklyn'], DESTINATION_IMAGES.newyork],
  ];

  for (const [keywords, img] of rules) {
    if (keywords.some((k) => lower.includes(k))) {
      return img;
    }
  }
  return DESTINATION_IMAGES.default;
}

export function parseBudgetINR(rawBudget, fallback = 60000) {
  if (typeof rawBudget === 'number' && Number.isFinite(rawBudget) && rawBudget > 0) {
    return Math.round(rawBudget);
  }
  const cleaned = String(rawBudget ?? '').replace(/[^\d.]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : fallback;
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

function findCatalogDestination(query) {
  if (!query || !query.trim()) return null;
  const q = query.trim().toLowerCase();
  return (
    DESTINATIONS_CATALOG.find(
      (d) =>
        d.id === q ||
        d.name.toLowerCase() === q ||
        d.name.toLowerCase().includes(q) ||
        q.includes(d.id) ||
        d.country.toLowerCase() === q
    ) || null
  );
}

function estimateDestinationCost(dest, { days, travelers, style }) {
  const safeDays = Math.max(1, Math.min(30, Number(days) || 5));
  const safeTravelers = Math.max(1, Math.min(20, Number(travelers) || 2));
  const styleKey = ['budget', 'comfort', 'luxury'].includes(style) ? style : 'comfort';

  const dailyRate = dest.dailyPerPersonINR[styleKey];
  const stayMult = styleKey === 'budget' ? 0.36 : styleKey === 'comfort' ? 0.42 : 0.48;
  const foodMult = 0.22;
  const activitiesMult = 0.22;
  const transitMult = 1 - (stayMult + foodMult + activitiesMult);

  const groundTotal = dailyRate * safeDays * safeTravelers;
  const flightDiscount = styleKey === 'budget' ? 0.88 : styleKey === 'luxury' ? 1.45 : 1.0;
  const flightsTotal = Math.round(dest.flightBasePerPersonINR * flightDiscount * safeTravelers);

  const stayCost = Math.round(groundTotal * stayMult);
  const foodCost = Math.round(groundTotal * foodMult);
  const activitiesCost = Math.round(groundTotal * activitiesMult);
  const localTransitCost = Math.round(groundTotal * transitMult);

  const estimatedTotalINR = flightsTotal + stayCost + foodCost + activitiesCost + localTransitCost;
  const perPersonINR = Math.round(estimatedTotalINR / safeTravelers);

  const breakdown = [
    { category: 'Flights & Long-Haul Transit', amountINR: flightsTotal, note: `Round-trip estimate for ${safeTravelers} traveler(s) to ${dest.airportCode}` },
    { category: 'Accommodation', amountINR: stayCost, note: `${safeDays - 1 || 1} night(s) (${styleKey} tier)` },
    { category: 'Food & Local Dining', amountINR: foodCost, note: 'Meals, cafés & signature regional dishes' },
    { category: 'Experiences & Tickets', amountINR: activitiesCost, note: 'Guided tours, entry passes & activities' },
    { category: 'Local Transit & Buffer', amountINR: localTransitCost, note: 'Cabs, metro/ferries & 5% contingency' },
  ].map((item) => ({
    ...item,
    percentage: Math.round((item.amountINR / Math.max(1, estimatedTotalINR)) * 100),
  }));

  return { estimatedTotalINR, perPersonINR, breakdown, flightsTotal };
}

export function scoreDestination(dest, params) {
  const budgetINR = parseBudgetINR(params.budgetINR, 60000);
  const days = Math.max(1, Number(params.days) || 5);
  const travelers = Math.max(1, Number(params.travelers) || 2);
  const style = normalizeStyle(params.style);
  const interests = normalizeInterests(params.interests);
  const month = normalizeMonth(params.month);

  const cost = estimateDestinationCost(dest, { days, travelers, style });

  // 1. Budget Fit (40 pts)
  const ratio = cost.estimatedTotalINR / Math.max(1, budgetINR);
  let budgetScore = 40;
  if (ratio <= 0.95) {
    budgetScore = 40;
  } else if (ratio <= 1.12) {
    budgetScore = 34;
  } else if (ratio <= 1.35) {
    budgetScore = 22;
  } else {
    budgetScore = Math.max(6, Math.round(40 - (ratio - 1) * 25));
  }

  // 2. Interest Match (30 pts)
  let interestScore = 22;
  if (interests.length > 0) {
    const matches = interests.filter((tag) =>
      dest.categories.some(
        (cat) => cat.toLowerCase().includes(tag.toLowerCase()) || tag.toLowerCase().includes(cat.toLowerCase())
      )
    ).length;
    interestScore = Math.round(10 + (matches / interests.length) * 20);
  }

  // 3. Seasonality Fit (15 pts)
  const isBestMonth = dest.bestMonths.includes(month);
  const seasonScore = isBestMonth ? 15 : 9;

  // 4. Duration Fit (15 pts)
  const [minIdeal, maxIdeal] = dest.idealDays;
  let durationScore = 15;
  if (days < minIdeal) {
    durationScore = Math.max(7, 15 - (minIdeal - days) * 3);
  } else if (days > maxIdeal + 2) {
    durationScore = 11;
  }

  const totalScore = Math.min(99, Math.max(52, budgetScore + interestScore + seasonScore + durationScore));

  let budgetStatus = 'Within Budget';
  if (ratio > 1.15) budgetStatus = 'Over Budget';
  else if (ratio > 0.95) budgetStatus = 'Tight Fit';

  const reasons = [];
  if (interests.length > 0) {
    const matchedTags = interests.filter((t) =>
      dest.categories.some(
        (cat) => cat.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(cat.toLowerCase())
      )
    );
    if (matchedTags.length) reasons.push(`matches ${matchedTags.join(', ')}`);
  }
  if (isBestMonth) reasons.push(`peak weather in ${month}`);
  if (budgetStatus === 'Within Budget') reasons.push('fits comfortably inside your budget');
  else if (budgetStatus === 'Tight Fit') reasons.push('close to your target budget');
  else reasons.push('premium relative to current budget');

  return {
    dest,
    matchScore: totalScore,
    budgetStatus,
    cost,
    matchReason: reasons.length
      ? `Strong pick: ${reasons.join(' • ')}.`
      : `Balanced match across duration, season, and travel style.`,
  };
}

function buildDayItinerary(dest, days, style, estimatedTotalINR) {
  const templates = dest.dayTemplates || [];
  const perDayBudget = Math.round((estimatedTotalINR * 0.6) / Math.max(1, days));
  const extraActivities = [
    {
      title: 'Hidden Local Neighborhoods & Markets',
      morning: `Slow morning coffee and neighborhood walk through ${dest.name}'s local quarter`,
      afternoon: `Discover artisan workshops, scenic viewpoints, and hidden cafés`,
      evening: `Sunset photography walk and local street food trail`,
      dining: `Chef-recommended regional specialties (${style} pick)`,
    },
    {
      title: 'Leisure & Signature Cultural Experience',
      morning: `Optional wellness session, cooking class, or sunrise viewpoint excursion`,
      afternoon: `Revisit favorite spots or relax by the waterfront/scenic promenade`,
      evening: `Souvenir shopping and farewell celebration dinner`,
      dining: `Signature local tasting platter in ${dest.name}`,
    },
  ];

  const plan = [];
  for (let i = 0; i < days; i++) {
    const base =
      i < templates.length
        ? templates[i]
        : extraActivities[(i - templates.length) % extraActivities.length];
    plan.push({
      day: `Day ${i + 1}`,
      title: i === days - 1 && days > templates.length ? `Departure & Final Highlights in ${dest.name}` : base.title,
      morning: base.morning,
      afternoon: base.afternoon,
      evening: base.evening,
      dining: base.dining,
      estimatedDayCostINR: perDayBudget,
    });
  }
  return plan;
}

function buildFlightPredictions(dest, origin, travelers, style) {
  const safeOrigin = (origin && origin.trim()) || 'New Delhi';
  const baseFare = dest.flightBasePerPersonINR;
  const isIntl = dest.region === 'International';

  const carriers = isIntl
    ? [
        { airline: 'Air India / Vistara Direct', stops: 'Non-stop', mult: 1.05, tip: 'Best time-saver for shorter trips' },
        { airline: 'IndiGo / Partner Saver', stops: '1 Stop', mult: 0.84, tip: 'Lowest fare when booked 3+ weeks ahead' },
        { airline: 'Emirates / Singapore Airlines', stops: '1 Stop (Premium)', mult: 1.38, tip: 'Top-rated cabin comfort & baggage allowance' },
      ]
    : [
        { airline: 'IndiGo Express', stops: 'Non-stop', mult: 0.92, tip: 'Highest daily frequency & reliable morning slots' },
        { airline: 'Air India', stops: 'Non-stop', mult: 1.04, tip: 'Includes complimentary meal & 15–20kg check-in' },
        { airline: 'Akasa / Vistara Flex', stops: 'Non-stop', mult: 1.12, tip: 'Flexible rescheduling option' },
      ];

  return carriers.map((c) => {
    const perPerson = Math.round(baseFare * c.mult * (style === 'luxury' ? 1.35 : 1));
    return {
      airline: c.airline,
      route: `${safeOrigin} → ${dest.name} (${dest.airportCode})`,
      duration: dest.flightHours,
      stops: c.stops,
      estimatedRoundTripPerPersonINR: perPerson,
      totalForGroupINR: perPerson * travelers,
      bookingTip: c.tip,
    };
  });
}

function buildCustomFallbackDestination(query, params) {
  const name = query.trim();
  const isIntl = ![
    'india', 'manali', 'shimla', 'ladakh', 'rishikesh', 'varanasi', 'ooty', 'coorg',
    'munnar', 'darjeeling', 'andaman', 'hampi', 'himachal', 'uttarakhand', 'sikkim',
    'mussoorie', 'nainital', 'pondicherry', 'goa', 'kashmir', 'kerala', 'jaipur', 'udaipur',
    'meghalaya', 'shillong', 'mysore', 'mysuru', 'srinagar', 'leh',
  ].some((k) => name.toLowerCase().includes(k));
  return {
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    country: isIntl ? 'International' : 'India',
    region: isIntl ? 'International' : 'India',
    categories: params.interests?.length ? params.interests : ['City', 'Heritage', 'Food'],
    bestMonths: [params.month || getCurrentMonthShort(), 'Oct', 'Nov', 'Mar', 'Apr'],
    idealDays: [4, 7],
    dailyPerPersonINR: isIntl
      ? { budget: 6500, comfort: 12500, luxury: 28000 }
      : { budget: 2800, comfort: 5600, luxury: 14000 },
    flightBasePerPersonINR: isIntl ? 42000 : 7500,
    flightHours: isIntl ? '7h 15m' : '2h 10m',
    airportCode: name.slice(0, 3).toUpperCase(),
    tagline: `Custom predicted travel plan for ${name} tailored to your pace and budget`,
    image: resolveDestinationImage(name),
    lat: null,
    lng: null,
    spots: [
      { name: `${name} Old Town & Cultural Center`, category: 'Heritage', bestTime: 'Morning', note: `Explore iconic landmarks and historic quarters in ${name}.` },
      { name: `${name} Scenic Viewpoint / Waterfront`, category: 'Nature', bestTime: 'Sunset', note: `Best panoramic vista and golden-hour stroll in ${name}.` },
      { name: `${name} Signature Food & Market Street`, category: 'Food', bestTime: 'Evening', note: `Sample authentic regional cuisine and artisan crafts.` },
      { name: `${name} Day Excursion & Nature Trail`, category: 'Adventure', bestTime: 'Full Day', note: `Popular nearby day-trip highlights around ${name}.` },
    ],
    hotels: [
      { name: `${name} Central Boutique Inn`, tier: 'Budget', area: 'City Center', pricePerNightINR: isIntl ? 6200 : 2400, rating: 4.5, amenities: ['Wi-Fi', 'Breakfast', 'Transit Access'] },
      { name: `${name} Horizon Comfort Suites`, tier: 'Comfort', area: 'Downtown / Scenic District', pricePerNightINR: isIntl ? 14000 : 6800, rating: 4.7, amenities: ['Spa', 'Pool', 'Airport Transfer'] },
      { name: `The Grand ${name} Palace & Resort`, tier: 'Luxury', area: 'Prime Waterfront / Ridge', pricePerNightINR: isIntl ? 34000 : 18500, rating: 4.9, amenities: ['Concierge', 'Fine Dining', 'Luxury Spa'] },
    ],
    dayTemplates: [
      { title: `Arrival & Orientation in ${name}`, morning: `Arrive in ${name}, check in and settle into your hotel`, afternoon: `Gentle walk around the central district and main plaza`, evening: `Sunset viewpoint and local orientation stroll`, dining: `Welcome dinner featuring ${name}'s signature dishes` },
      { title: `Iconic Landmarks & Heritage of ${name}`, morning: `Visit ${name}'s top cultural landmarks and museums early`, afternoon: `Guided neighborhood tour and local café break`, evening: `Explore illuminated evening markets and waterfront`, dining: `Highly-rated local bistro or traditional eatery` },
      { title: `Nature & Adventure Around ${name}`, morning: `Half-day scenic excursion or outdoor activity`, afternoon: `Panoramic viewpoints and hidden local gems`, evening: `Relaxed spa / lounge evening`, dining: `Scenic dinner overlooking city or landscape views` },
      { title: `Local Flavors & Departure`, morning: `Morning artisanal market and souvenir shopping`, afternoon: `Leisure brunch and final sightseeing stop`, evening: `Transfer for return journey home`, dining: `Farewell café brunch` },
    ],
  };
}

export function predictTravelPlanLocal(rawParams, fallbackReason = null) {
  const budgetINR = parseBudgetINR(rawParams.budgetINR, 65000);
  const travelers = Math.max(1, Math.min(20, Number(rawParams.travelers) || 2));
  const days = Math.max(1, Math.min(30, Number(rawParams.days) || 5));
  const style = normalizeStyle(rawParams.style);
  const interests = normalizeInterests(rawParams.interests);
  const month = normalizeMonth(rawParams.month);
  const origin = (rawParams.origin && rawParams.origin.trim()) || 'Your Origin';

  const normalizedParams = { ...rawParams, budgetINR, travelers, days, style, interests, month, origin };

  const scoredAll = DESTINATIONS_CATALOG.map((d) => scoreDestination(d, normalizedParams)).sort(
    (a, b) => b.matchScore - a.matchScore
  );

  const requested = findCatalogDestination(rawParams.destination);
  let chosenScored;
  let alternatives;

  if (requested) {
    chosenScored = scoredAll.find((s) => s.dest.id === requested.id);
    alternatives = scoredAll.filter((s) => s.dest.id !== requested.id).slice(0, 3);
  } else if (rawParams.destination && rawParams.destination.trim()) {
    const customDest = buildCustomFallbackDestination(rawParams.destination, normalizedParams);
    chosenScored = scoreDestination(customDest, normalizedParams);
    alternatives = scoredAll.slice(0, 3);
  } else {
    // Auto-predicted best match!
    chosenScored = scoredAll[0];
    alternatives = scoredAll.slice(1, 4);
  }

  const { dest, matchScore, budgetStatus, cost, matchReason } = chosenScored;
  const delta = budgetINR - cost.estimatedTotalINR;

  let savingTip = `Book flights 3–4 weeks ahead and bundle stays to save ~${formatINR(cost.estimatedTotalINR * 0.1)}.`;
  if (delta < 0) {
    savingTip = `Estimated trip exceeds your ${formatINR(budgetINR)} budget by ${formatINR(Math.abs(delta))}. Switching to a "${style === 'luxury' ? 'comfort' : 'budget'}" stay or trimming 1 day brings it on target.`;
  } else if (delta > 15000) {
    savingTip = `You have ${formatINR(delta)} headroom left — you could upgrade to boutique experiences or extend by 1 extra day.`;
  }

  const hotels = dest.hotels.map((h) => ({
    ...h,
    recommended: h.tier.toLowerCase() === style,
    totalStayINR: h.pricePerNightINR * Math.max(1, days - 1),
    whyRecommended:
      h.tier.toLowerCase() === style
        ? `Best alignment with your "${style}" travel style`
        : `${h.tier} alternative in ${h.area}`,
  }));

  return {
    source: 'local',
    modelLabel: fallbackReason ? 'Smart Local Predictor (Fallback)' : 'Smart Local Prediction Engine',
    fallbackReason,
    destination: dest.name,
    country: dest.country,
    tagline: dest.tagline,
    image: dest.image || resolveDestinationImage(dest.name),
    days,
    travelers,
    style,
    origin,
    month,
    targetBudgetINR: budgetINR,
    matchScore,
    matchReason,
    bestTimeToVisit: dest.bestMonths.join(', '),
    weatherSummary: dest.bestMonths.includes(month)
      ? `${month} is peak ideal weather for ${dest.name}.`
      : `${month} is shoulder/off-peak season in ${dest.name} — expect fewer crowds and softer hotel rates.`,
    costPrediction: {
      estimatedTotalINR: cost.estimatedTotalINR,
      perPersonINR: cost.perPersonINR,
      budgetStatus,
      budgetDeltaINR: delta,
      savingTip,
      breakdown: cost.breakdown,
    },
    itinerary: buildDayItinerary(dest, days, style, cost.estimatedTotalINR),
    hotels,
    flights: buildFlightPredictions(dest, origin, travelers, style),
    spots: dest.spots,
    alternativePredictions: alternatives.map((a) => ({
      name: a.dest.name,
      country: a.dest.country,
      matchScore: a.matchScore,
      estimatedTotalINR: a.cost.estimatedTotalINR,
      budgetStatus: a.budgetStatus,
      reason: a.matchReason,
    })),
  };
}

function extractJsonFromText(text) {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('Could not parse JSON from Gemini response');
  }
}

export async function generateTripPrediction(rawParams, apiKey = '') {
  const effectiveKey = (apiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  const localBaseline = predictTravelPlanLocal(rawParams);

  if (!effectiveKey) {
    return {
      ...localBaseline,
      source: 'local',
      modelLabel: 'Smart Local Prediction Engine (Add Gemini key for Live LLM)',
      fallbackReason: null,
    };
  }

  const budgetINR = parseBudgetINR(rawParams.budgetINR, 65000);
  const travelers = Math.max(1, Math.min(20, Number(rawParams.travelers) || 2));
  const days = Math.max(1, Math.min(30, Number(rawParams.days) || 5));
  const style = normalizeStyle(rawParams.style);
  const parsedInterests = normalizeInterests(rawParams.interests);
  const interests = parsedInterests.length ? parsedInterests.join(', ') : 'Sightseeing, Local Culture, Food';
  const month = normalizeMonth(rawParams.month);
  const origin = (rawParams.origin && rawParams.origin.trim()) || 'New Delhi';
  const destinationInstruction =
    rawParams.destination && rawParams.destination.trim()
      ? `Destination requested by traveler: "${rawParams.destination.trim()}"`
      : `Destination was left blank — PREDICT the single best real-world destination for this budget, month, interests, and duration.`;

  const prompt = `You are TravelSphere AI, an expert travel cost predictor and itinerary planner.
Traveler profile:
- Origin City: ${origin}
- ${destinationInstruction}
- Total Budget: ₹${budgetINR} INR
- Travelers: ${travelers}
- Duration: ${days} days
- Travel Style: ${style}
- Interests: ${interests}
- Travel Month: ${month}

Return ONLY valid JSON (no markdown commentary) with this exact structure:
{
  "destination": "City or Region Name",
  "country": "Country Name",
  "tagline": "Short inspiring 1-line tagline",
  "matchScore": 92,
  "matchReason": "Concise 1-2 sentence explanation of why this fits budget, weather, and interests",
  "bestTimeToVisit": "e.g. Oct - Mar",
  "weatherSummary": "Expected weather during ${month} and packing tip",
  "costPrediction": {
    "estimatedTotalINR": 72000,
    "perPersonINR": 36000,
    "budgetStatus": "Within Budget" | "Tight Fit" | "Over Budget",
    "savingTip": "Actionable tip tailored to this budget",
    "breakdown": [
      { "category": "Flights & Transit", "amountINR": 22000, "percentage": 31, "note": "Round-trip estimate" },
      { "category": "Accommodation", "amountINR": 26000, "percentage": 36, "note": "Stay details" },
      { "category": "Food & Dining", "amountINR": 11000, "percentage": 15, "note": "Local meals" },
      { "category": "Experiences & Tickets", "amountINR": 8000, "percentage": 11, "note": "Entry fees & tours" },
      { "category": "Local Transit & Buffer", "amountINR": 5000, "percentage": 7, "note": "Cabs & buffer" }
    ]
  },
  "itinerary": [
    {
      "day": "Day 1",
      "title": "Day title",
      "morning": "Morning plan",
      "afternoon": "Afternoon plan",
      "evening": "Evening plan",
      "dining": "Recommended local dish or dining spot",
      "estimatedDayCostINR": 6500
    }
  ],
  "hotels": [
    {
      "name": "Real or realistic hotel name",
      "tier": "Budget" | "Comfort" | "Luxury",
      "area": "Neighborhood",
      "pricePerNightINR": 5500,
      "rating": 4.7,
      "amenities": ["Wi-Fi", "Breakfast", "Pool"],
      "whyRecommended": "Short reason"
    }
  ],
  "flights": [
    {
      "airline": "Carrier name",
      "route": "${origin} → Destination",
      "duration": "e.g. 4h 20m",
      "stops": "Non-stop" | "1 Stop",
      "estimatedRoundTripPerPersonINR": 18000,
      "bookingTip": "Short booking insight"
    }
  ],
  "spots": [
    {
      "name": "Landmark name",
      "category": "Heritage" | "Beach" | "Mountain" | "City" | "Adventure" | "Food",
      "bestTime": "Morning" | "Sunset" | "Evening",
      "lat": 0.0,
      "lng": 0.0,
      "note": "1-sentence highlight"
    }
  ],
  "alternativePredictions": [
    {
      "name": "Alternative Destination",
      "country": "Country",
      "matchScore": 88,
      "estimatedTotalINR": 62000,
      "budgetStatus": "Within Budget",
      "reason": "Why it's a great backup option"
    }
  ]
}
Requirements:
- "itinerary" MUST have exactly ${days} items (Day 1 to Day ${days}).
- "hotels" MUST have 3 options (Budget, Comfort, Luxury).
- "flights" MUST have 2-3 realistic options from ${origin}.
- "spots" MUST have 4-5 real landmarks with accurate latitude/longitude numbers.
- All currency amounts MUST be realistic numbers in INR (₹) for ${travelers} traveler(s) over ${days} days.`;

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  let lastError = null;

  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(effectiveKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: 'application/json',
            },
          }),
        }
      );

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        const msg = errPayload?.error?.message || `HTTP ${response.status}`;
        throw new Error(`${model}: ${msg}`);
      }

      const payload = await response.json();
      const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error(`${model}: Empty response from Gemini`);
      }

      const ai = extractJsonFromText(rawText);
      const estimatedTotal = Number(ai?.costPrediction?.estimatedTotalINR) || localBaseline.costPrediction.estimatedTotalINR;
      const nights = Math.max(1, days - 1);

      const normalizedHotels =
        Array.isArray(ai.hotels) && ai.hotels.length > 0
          ? ai.hotels.map((h) => ({
              name: h.name || 'Curated Stay',
              tier: h.tier || 'Comfort',
              area: h.area || ai.destination || localBaseline.destination,
              pricePerNightINR: Number(h.pricePerNightINR) || 6000,
              totalStayINR: (Number(h.pricePerNightINR) || 6000) * nights,
              rating: Number(h.rating) || 4.6,
              amenities: Array.isArray(h.amenities) ? h.amenities : ['Wi-Fi', 'Breakfast'],
              recommended: String(h.tier || '').toLowerCase() === style,
              whyRecommended: h.whyRecommended || `Curated ${h.tier || 'comfort'} option`,
            }))
          : localBaseline.hotels;

      const normalizedFlights =
        Array.isArray(ai.flights) && ai.flights.length > 0
          ? ai.flights.map((f) => {
              const perPerson = Number(f.estimatedRoundTripPerPersonINR) || 12000;
              return {
                airline: f.airline || 'Major Carrier',
                route: f.route || `${origin} → ${ai.destination || localBaseline.destination}`,
                duration: f.duration || '4h 00m',
                stops: f.stops || 'Non-stop',
                estimatedRoundTripPerPersonINR: perPerson,
                totalForGroupINR: perPerson * travelers,
                bookingTip: f.bookingTip || 'Book early for best fare',
              };
            })
          : localBaseline.flights;

      return {
        ...localBaseline,
        source: 'gemini',
        modelLabel: `Live Gemini AI (${model})`,
        fallbackReason: null,
        destination: ai.destination || localBaseline.destination,
        country: ai.country || localBaseline.country,
        tagline: ai.tagline || localBaseline.tagline,
        image: resolveDestinationImage(ai.destination || localBaseline.destination),
        matchScore: Math.min(100, Math.max(1, Number(ai.matchScore) || localBaseline.matchScore)),
        matchReason: ai.matchReason || localBaseline.matchReason,
        bestTimeToVisit: ai.bestTimeToVisit || localBaseline.bestTimeToVisit,
        weatherSummary: ai.weatherSummary || localBaseline.weatherSummary,
        costPrediction: {
          estimatedTotalINR: estimatedTotal,
          perPersonINR: Number(ai?.costPrediction?.perPersonINR) || Math.round(estimatedTotal / travelers),
          budgetStatus: ai?.costPrediction?.budgetStatus || (estimatedTotal <= budgetINR * 0.95 ? 'Within Budget' : estimatedTotal <= budgetINR * 1.15 ? 'Tight Fit' : 'Over Budget'),
          budgetDeltaINR: budgetINR - estimatedTotal,
          savingTip: ai?.costPrediction?.savingTip || localBaseline.costPrediction.savingTip,
          breakdown:
            Array.isArray(ai?.costPrediction?.breakdown) && ai.costPrediction.breakdown.length > 0
              ? ai.costPrediction.breakdown.map((b) => ({
                  category: b.category || 'Expense',
                  amountINR: Number(b.amountINR) || 0,
                  percentage: Number(b.percentage) || Math.round(((Number(b.amountINR) || 0) / Math.max(1, estimatedTotal)) * 100),
                  note: b.note || '',
                }))
              : localBaseline.costPrediction.breakdown,
        },
        itinerary:
          Array.isArray(ai.itinerary) && ai.itinerary.length > 0
            ? ai.itinerary
            : localBaseline.itinerary,
        hotels: normalizedHotels,
        flights: normalizedFlights,
        spots: Array.isArray(ai.spots) && ai.spots.length > 0 ? ai.spots : localBaseline.spots,
        alternativePredictions:
          Array.isArray(ai.alternativePredictions) && ai.alternativePredictions.length > 0
            ? ai.alternativePredictions
            : localBaseline.alternativePredictions,
      };
    } catch (err) {
      lastError = err;
    }
  }

  return {
    ...localBaseline,
    source: 'local-fallback',
    modelLabel: 'Smart Local Predictor (Gemini Fallback)',
    fallbackReason: lastError ? `Gemini API unavailable (${lastError.message}) — generated using Smart Local Predictor.` : 'Fell back to Smart Local Predictor.',
  };
}
