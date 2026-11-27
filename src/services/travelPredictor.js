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

export function normalizeStyle(rawStyle, context = null) {
  const s = String(rawStyle || '').trim().toLowerCase();
  if (s.includes('lux') || s.includes('prem') || s.includes('5 star') || s.includes('5-star')) return 'luxury';
  if (s.includes('budg') || s.includes('cheap') || s.includes('back') || s.includes('econ')) return 'budget';
  if (s.includes('comf') || s.includes('mid') || s.includes('std')) return 'comfort';
  if (context && context.budgetINR > 0) {
    const perPersonPerDay =
      context.budgetINR / (Math.max(1, context.days || 1) * Math.max(1, context.travelers || 1));
    if (perPersonPerDay <= 2500) return 'budget';
    if (perPersonPerDay <= 7500) return 'comfort';
    return 'luxury';
  }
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

function distributeAmountByWeights(totalINR, weightedItems) {
  const safeTotal = Math.max(0, Math.round(Number(totalINR) || 0));
  const totalWeight = weightedItems.reduce((sum, item) => sum + Math.max(0, Number(item.weight) || 0), 0);

  if (totalWeight <= 0 || safeTotal === 0) {
    return weightedItems.map(({ weight: _w, ...rest }) => ({
      ...rest,
      amountINR: 0,
      percentage: 0,
    }));
  }

  const rawAllocations = weightedItems.map((item, idx) => {
    const w = Math.max(0, Number(item.weight) || 0);
    const exact = (safeTotal * w) / totalWeight;
    const floored = w > 0 ? Math.floor(exact) : 0;
    return {
      idx,
      item,
      weight: w,
      amountINR: floored,
      fraction: exact - floored,
    };
  });

  let remaining = safeTotal - rawAllocations.reduce((sum, entry) => sum + entry.amountINR, 0);
  const byRemainder = [...rawAllocations]
    .filter((entry) => entry.weight > 0)
    .sort((a, b) => b.fraction - a.fraction || b.weight - a.weight);

  let cursor = 0;
  while (remaining > 0 && byRemainder.length > 0) {
    byRemainder[cursor % byRemainder.length].amountINR += 1;
    remaining -= 1;
    cursor += 1;
  }

  return rawAllocations.map(({ item: { weight: _w, ...rest }, amountINR }) => ({
    ...rest,
    amountINR,
    percentage: Math.round((amountINR / Math.max(1, safeTotal)) * 100),
  }));
}

function distributeDailySpends(totalINR, days, rawWeights = null) {
  const safeDays = Math.max(1, Number(days) || 1);
  const safeTotal = Math.max(0, Math.round(Number(totalINR) || 0));
  if (Array.isArray(rawWeights) && rawWeights.length === safeDays) {
    const totalWeight = rawWeights.reduce((sum, v) => sum + Math.max(0, Number(v) || 0), 0);
    if (totalWeight > 0) {
      return distributeAmountByWeights(
        safeTotal,
        rawWeights.map((w) => ({ weight: Math.max(0, Number(w) || 0) }))
      ).map((x) => x.amountINR);
    }
  }
  const base = Math.floor(safeTotal / safeDays);
  const rem = safeTotal - base * safeDays;
  return Array.from({ length: safeDays }, (_, i) => base + (i < rem ? 1 : 0));
}

function estimateBenchmarkCost(dest, { days, travelers, style }) {
  const safeDays = Math.max(1, Math.min(30, Number(days) || 5));
  const nights = Math.max(0, safeDays - 1);
  const safeTravelers = Math.max(1, Math.min(20, Number(travelers) || 2));
  const styleKey = ['budget', 'comfort', 'luxury'].includes(style) ? style : 'comfort';

  const dailyRate = dest.dailyPerPersonINR[styleKey];
  const groundTotal =
    nights === 0
      ? Math.round(dailyRate * 0.55 * safeTravelers)
      : dailyRate * safeDays * safeTravelers;

  const flightDiscount = styleKey === 'budget' ? 0.88 : styleKey === 'luxury' ? 1.45 : 1.0;
  const benchmarkFlightsTotal = Math.round(dest.flightBasePerPersonINR * flightDiscount * safeTravelers);
  const benchmarkTotalINR = benchmarkFlightsTotal + groundTotal;

  const minGroundFloorINR =
    nights * 550 * Math.ceil(safeTravelers / 2) + safeDays * safeTravelers * 450 + safeTravelers * 300;

  return {
    safeDays,
    nights,
    safeTravelers,
    styleKey,
    benchmarkTotalINR,
    benchmarkFlightsTotal,
    minGroundFloorINR,
  };
}

function estimateDestinationCost(dest, { budgetINR, days, travelers, style }) {
  const benchmark = estimateBenchmarkCost(dest, { days, travelers, style });
  const { safeDays, nights, safeTravelers, styleKey, benchmarkTotalINR, benchmarkFlightsTotal, minGroundFloorINR } =
    benchmark;

  const plannedTotalINR = Math.max(1, Math.round(Number(budgetINR) || benchmarkTotalINR));
  const perPersonINR = Math.round(plannedTotalINR / safeTravelers);
  const useFlights = plannedTotalINR >= benchmarkFlightsTotal * 0.85 + safeDays * safeTravelers * 1200;

  let categories;
  if (nights === 0) {
    categories = [
      {
        key: 'transit',
        category: useFlights ? 'Flights & Express Transit' : 'Local Rail / Bus / Cab Transit',
        weight: useFlights ? 0.58 : 0.35,
        note: useFlights
          ? `Same-day return flights & airport transfers for ${safeTravelers} traveler(s) to ${dest.airportCode}`
          : `Bus, local train or shared cab round-trip for ${safeTravelers} traveler(s)`,
      },
      {
        key: 'stay',
        category: 'Accommodation',
        weight: 0,
        note: '0 night(s) — Same-day trip (no overnight hotel required)',
      },
      {
        key: 'food',
        category: 'Food & Local Dining',
        weight: useFlights ? 0.18 : 0.35,
        note:
          perPersonINR <= 1500
            ? 'Street food, local thalis & chai within your day budget'
            : 'Meals, cafés & signature regional dishes',
      },
      {
        key: 'activities',
        category: 'Experiences & Tickets',
        weight: useFlights ? 0.14 : 0.2,
        note:
          perPersonINR <= 1500
            ? 'Public parks, ghats, heritage walks & low-entry spots'
            : 'Guided tours, entry passes & activities',
      },
      {
        key: 'buffer',
        category: 'Local Transit & Buffer',
        weight: 0.1,
        note: 'Local autos, metro & emergency contingency',
      },
    ];
  } else if (useFlights) {
    const flightRatio = Math.min(0.45, Math.max(0.22, benchmarkFlightsTotal / Math.max(1, plannedTotalINR)));
    const groundRatio = 1 - flightRatio;
    const stayShare = styleKey === 'luxury' ? 0.48 : styleKey === 'comfort' ? 0.44 : 0.38;
    const foodShare = 0.24;
    const expShare = 0.2;
    const localShare = 1 - (stayShare + foodShare + expShare);

    categories = [
      {
        key: 'transit',
        category: 'Flights & Long-Haul Transit',
        weight: flightRatio,
        note: `Round-trip estimate for ${safeTravelers} traveler(s) to ${dest.airportCode}`,
      },
      {
        key: 'stay',
        category: 'Accommodation',
        weight: groundRatio * stayShare,
        note: `${nights} night(s) (${styleKey} tier)`,
      },
      {
        key: 'food',
        category: 'Food & Local Dining',
        weight: groundRatio * foodShare,
        note: 'Meals, cafés & signature regional dishes',
      },
      {
        key: 'activities',
        category: 'Experiences & Tickets',
        weight: groundRatio * expShare,
        note: 'Guided tours, entry passes & activities',
      },
      {
        key: 'buffer',
        category: 'Local Transit & Buffer',
        weight: groundRatio * localShare,
        note: 'Cabs, metro/ferries & contingency',
      },
    ];
  } else {
    categories = [
      {
        key: 'transit',
        category: 'Train / Intercity Bus Transit',
        weight: 0.22,
        note: `Value rail / express bus option for ${safeTravelers} traveler(s) (keeps within ₹${plannedTotalINR.toLocaleString('en-IN')})`,
      },
      {
        key: 'stay',
        category: 'Accommodation',
        weight: 0.34,
        note: `${nights} night(s) (${styleKey} / value stay matched to budget)`,
      },
      {
        key: 'food',
        category: 'Food & Local Dining',
        weight: 0.22,
        note: 'Local eateries, regional thalis & cafés',
      },
      {
        key: 'activities',
        category: 'Experiences & Tickets',
        weight: 0.14,
        note: 'Self-guided landmarks, parks & entry tickets',
      },
      {
        key: 'buffer',
        category: 'Local Transit & Buffer',
        weight: 0.08,
        note: 'Autos, local buses & small buffer',
      },
    ];
  }

  const allocated = distributeAmountByWeights(plannedTotalINR, categories);
  const byKey = Object.fromEntries(allocated.map((item) => [item.key, item.amountINR]));
  const breakdown = allocated.map(({ key: _k, ...rest }) => rest);

  return {
    estimatedTotalINR: plannedTotalINR,
    perPersonINR,
    breakdown,
    flightsTotal: byKey.transit || 0,
    stayTotalINR: byKey.stay || 0,
    useFlights,
    benchmarkTotalINR,
    benchmarkFlightsTotal,
    minGroundFloorINR,
    nights,
  };
}

export function scoreDestination(dest, params) {
  const budgetINR = parseBudgetINR(params.budgetINR, 60000);
  const days = Math.max(1, Number(params.days) || 5);
  const travelers = Math.max(1, Number(params.travelers) || 2);
  const style = normalizeStyle(params.style, { budgetINR, days, travelers });
  const interests = normalizeInterests(params.interests);
  const month = normalizeMonth(params.month);

  const cost = estimateDestinationCost(dest, { budgetINR, days, travelers, style });

  // 1. Budget Fit (40 pts) measured against typical market benchmark
  const ratio = cost.benchmarkTotalINR / Math.max(1, budgetINR);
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
  if (budgetINR < cost.minGroundFloorINR * 0.85) {
    budgetStatus = 'Tight Budget Plan';
  } else if (budgetINR < cost.benchmarkTotalINR * 0.9 && !cost.useFlights) {
    budgetStatus = 'Budget Matched';
  } else if (ratio > 1.1) {
    budgetStatus = 'Tight Fit';
  }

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
  else if (budgetStatus === 'Budget Matched') reasons.push(`allocated to ${formatINR(budgetINR)} via value rail/bus & stays`);
  else if (budgetStatus === 'Tight Fit') reasons.push(`scaled closely to your ${formatINR(budgetINR)} target`);
  else reasons.push(`strict ${formatINR(budgetINR)} cap via local transit, street food & free sights`);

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

function buildDayItinerary(dest, days, style, estimatedTotalINR, options = {}) {
  const templates = dest.dayTemplates || [];
  const { nights = Math.max(0, days - 1), useFlights = true, travelers = 2 } = options;
  const perPersonPerDay = estimatedTotalINR / (Math.max(1, days) * Math.max(1, travelers));
  const isUltraBudgetDay = nights === 0 || (!useFlights && perPersonPerDay <= 1800);
  const dailySpends = distributeDailySpends(estimatedTotalINR, days);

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

    let { morning, afternoon, evening, dining, title } = base;
    if (i === days - 1 && days > templates.length) {
      title = `Departure & Final Highlights in ${dest.name}`;
    }

    if (i === 0 && nights === 0) {
      title = `Same-Day Highlights in ${dest.name}`;
      morning = `Arrive in ${dest.name} via ${useFlights ? 'early morning flight' : 'morning local train/bus'} and head straight to sightseeing (0 overnight stays)`;
      if (isUltraBudgetDay) {
        afternoon = `Explore top free-entry gardens, ghats, historical forts & local markets in ${dest.name}`;
        evening = `Sunset viewpoint stroll and return journey home`;
        dining = `Popular local street food, regional thali & chai fitted inside your ₹${dailySpends[0].toLocaleString('en-IN')} budget`;
      }
    } else if (isUltraBudgetDay && i > 0) {
      dining = `Budget-friendly regional thalis & local cafés in ${dest.name}`;
    }

    plan.push({
      day: `Day ${i + 1}`,
      title,
      morning,
      afternoon,
      evening,
      dining,
      estimatedDayCostINR: dailySpends[i],
    });
  }
  return plan;
}

function buildFlightPredictions(dest, origin, travelers, style, options = {}) {
  const safeOrigin = (origin && origin.trim()) || 'New Delhi';
  const baseFare = dest.flightBasePerPersonINR;
  const { useFlights = true, allocatedTransitINR = 0, budgetINR = null } = options;

  const carriers = [
    { airline: 'IndiGo Express', stops: 'Non-stop', mult: 0.92, tip: 'Highest daily frequency & reliable morning slots' },
    { airline: 'Air India', stops: 'Non-stop', mult: 1.04, tip: 'Includes complimentary meal & 15–20kg check-in' },
    { airline: 'Akasa / Vistara Flex', stops: 'Non-stop', mult: 1.12, tip: 'Flexible rescheduling option' },
  ];

  const airOptions = carriers.map((c) => {
    const perPerson = Math.round(baseFare * c.mult * (style === 'luxury' ? 1.35 : 1));
    return {
      airline: c.airline,
      route: `${safeOrigin} → ${dest.name} (${dest.airportCode})`,
      duration: dest.flightHours,
      stops: c.stops,
      estimatedRoundTripPerPersonINR: perPerson,
      totalForGroupINR: perPerson * travelers,
      bookingTip: !useFlights && budgetINR
        ? `Air benchmark only — exceeds your ${formatINR(budgetINR)} trip budget`
        : c.tip,
    };
  });

  if (!useFlights && allocatedTransitINR > 0) {
    return [
      {
        airline: 'Indian Railways / Intercity Express Bus',
        route: `${safeOrigin} → ${dest.name}`,
        duration: 'Budget Surface Route',
        stops: 'Budget Matched',
        estimatedRoundTripPerPersonINR: Math.round(allocatedTransitINR / Math.max(1, travelers)),
        totalForGroupINR: allocatedTransitINR,
        bookingTip: budgetINR
          ? `Recommended transit fitted inside your ${formatINR(budgetINR)} budget`
          : 'Most economical option for short or budget-focused trips',
      },
      ...airOptions,
    ];
  }

  return airOptions;
}

function buildCustomFallbackDestination(query, params) {
  const name = query.trim();
  const isIntl = false;
  return {
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    country: 'India',
    region: 'India',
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
  const style = normalizeStyle(rawParams.style, { budgetINR, days, travelers });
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
  const nights = cost.nights;
  const delta = budgetINR - cost.benchmarkTotalINR;

  let savingTip = `Plan allocated cleanly to match your ${formatINR(budgetINR)} budget across all ${days} day(s).`;
  if (!cost.useFlights) {
    savingTip = `Plan allocated strictly to your ${formatINR(budgetINR)} budget using train/bus transit, value food, and low-entry sights (no flights included). Typical standard trip with flights & ${style} stay runs ~${formatINR(cost.benchmarkTotalINR)}.`;
  } else if (delta > 15000) {
    savingTip = `Your ${formatINR(budgetINR)} budget exceeds typical standard cost (${formatINR(cost.benchmarkTotalINR)}) by ${formatINR(delta)} — extra room has been allocated toward upgraded stays & experiences.`;
  }

  const catalogHotels = dest.hotels.map((h) => ({
    ...h,
    recommended: nights > 0 && h.tier.toLowerCase() === style,
    totalStayINR: nights === 0 ? 0 : h.pricePerNightINR * nights,
    whyRecommended:
      nights === 0
        ? `Optional overnight reference (${h.tier} tier in ${h.area}) — 0 nights billed for 1-day trip`
        : h.tier.toLowerCase() === style
          ? `Best alignment with your "${style}" travel style`
          : `${h.tier} alternative in ${h.area}`,
  }));

  let hotels = catalogHotels;
  if (nights > 0 && cost.stayTotalINR > 0) {
    const targetPerNight = Math.max(400, Math.round(cost.stayTotalINR / nights));
    const minCatalogPerNight = Math.min(...catalogHotels.map((h) => h.pricePerNightINR));
    if (targetPerNight < minCatalogPerNight * 0.9) {
      hotels = [
        {
          name: `${dest.name} Budget Guest House / Hostel`,
          tier: 'Budget Match',
          area: 'Central Transit Hub',
          pricePerNightINR: targetPerNight,
          totalStayINR: cost.stayTotalINR,
          rating: 4.3,
          amenities: ['Clean Private/Dorm Rooms', 'Wi-Fi', 'Transit Access'],
          recommended: true,
          whyRecommended: `Tailored to fit your ${formatINR(cost.stayTotalINR)} accommodation allocation for ${nights} night(s)`,
        },
        ...catalogHotels.map((h) => ({ ...h, recommended: false })),
      ];
    }
  }

  return {
    source: 'local',
    modelLabel: fallbackReason ? 'Smart Local Predictor (Fallback)' : 'Smart Local Prediction Engine',
    fallbackReason,
    destination: dest.name,
    country: dest.country,
    tagline: dest.tagline,
    image: dest.image || resolveDestinationImage(dest.name),
    lat: dest.lat ?? null,
    lng: dest.lng ?? null,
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
    itinerary: buildDayItinerary(dest, days, style, cost.estimatedTotalINR, {
      nights,
      useFlights: cost.useFlights,
      travelers,
    }),
    hotels,
    flights: buildFlightPredictions(dest, origin, travelers, style, {
      useFlights: cost.useFlights,
      allocatedTransitINR: cost.flightsTotal,
      budgetINR,
    }),
    spots: dest.spots,
    alternativePredictions: alternatives.map((a) => ({
      name: a.dest.name,
      country: a.dest.country,
      matchScore: a.matchScore,
      estimatedTotalINR: a.cost.benchmarkTotalINR,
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

function reconcileAiPlanToBudget(ai, { budgetINR, days, travelers, localBaseline }) {
  const nights = Math.max(0, days - 1);
  const rawBreakdown =
    Array.isArray(ai?.costPrediction?.breakdown) && ai.costPrediction.breakdown.length > 0
      ? ai.costPrediction.breakdown
      : localBaseline.costPrediction.breakdown;

  const breakdownSum = rawBreakdown.reduce((sum, b) => sum + Math.max(0, Number(b.amountINR) || 0), 0);
  const reconciledBreakdown =
    breakdownSum > 0
      ? distributeAmountByWeights(
          budgetINR,
          rawBreakdown.map((b) => ({
            category: b.category || 'Expense',
            note: b.note || '',
            weight: Math.max(0, Number(b.amountINR) || 0),
          }))
        )
      : localBaseline.costPrediction.breakdown;

  const rawItinerary =
    Array.isArray(ai?.itinerary) && ai.itinerary.length > 0 ? ai.itinerary : localBaseline.itinerary;
  const dayWeights = rawItinerary.map((item) => Math.max(0, Number(item.estimatedDayCostINR) || 0));
  const reconciledDaySpends = distributeDailySpends(budgetINR, rawItinerary.length, dayWeights);

  const reconciledItinerary = rawItinerary.map((item, idx) => ({
    ...item,
    day: item.day || `Day ${idx + 1}`,
    estimatedDayCostINR: reconciledDaySpends[idx],
  }));

  return {
    nights,
    costPrediction: {
      estimatedTotalINR: budgetINR,
      perPersonINR: Math.round(budgetINR / Math.max(1, travelers)),
      budgetStatus: localBaseline.costPrediction.budgetStatus,
      budgetDeltaINR: localBaseline.costPrediction.budgetDeltaINR,
      savingTip: ai?.costPrediction?.savingTip || localBaseline.costPrediction.savingTip,
      breakdown: reconciledBreakdown,
    },
    itinerary: reconciledItinerary,
  };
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
  const nights = Math.max(0, days - 1);
  const style = normalizeStyle(rawParams.style, { budgetINR, days, travelers });
  const parsedInterests = normalizeInterests(rawParams.interests);
  const interests = parsedInterests.length ? parsedInterests.join(', ') : 'Sightseeing, Local Culture, Food';
  const month = normalizeMonth(rawParams.month);
  const origin = (rawParams.origin && rawParams.origin.trim()) || 'New Delhi';
  const destinationInstruction =
    rawParams.destination && rawParams.destination.trim()
      ? `Destination in India requested by traveler: "${rawParams.destination.trim()}"`
      : `Destination was left blank — PREDICT the single best destination in India for this budget, month, interests, and duration.`;

  const prompt = `You are TravelSphere, an expert India travel cost predictor and itinerary planner. Focus strictly on Indian destinations.
Traveler profile:
- Origin City: ${origin}
- ${destinationInstruction}
- Strict Total Trip Budget: ₹${budgetINR} INR
- Travelers: ${travelers}
- Duration: ${days} days (${nights} overnight stay(s))
- Travel Style: ${style}
- Interests: ${interests}
- Travel Month: ${month}

Return ONLY valid JSON (no markdown commentary) with this exact structure:
{
  "destination": "City or Region Name",
  "country": "India",
  "tagline": "Short inspiring 1-line tagline",
  "matchScore": 92,
  "matchReason": "Concise 1-2 sentence explanation of why this fits budget, weather, and interests",
  "bestTimeToVisit": "e.g. Oct - Mar",
  "weatherSummary": "Expected weather during ${month} and packing tip",
  "costPrediction": {
    "estimatedTotalINR": ${budgetINR},
    "perPersonINR": ${Math.round(budgetINR / travelers)},
    "budgetStatus": "Within Budget" | "Budget Matched" | "Tight Fit",
    "savingTip": "Actionable tip tailored to ₹${budgetINR}",
    "breakdown": [
      { "category": "Transit", "amountINR": 0, "percentage": 0, "note": "Local bus/train or flight matched to budget" },
      { "category": "Accommodation", "amountINR": 0, "percentage": 0, "note": "${nights} night(s)" },
      { "category": "Food & Dining", "amountINR": 0, "percentage": 0, "note": "Local meals" },
      { "category": "Experiences & Tickets", "amountINR": 0, "percentage": 0, "note": "Entry fees & tours" },
      { "category": "Local Transit & Buffer", "amountINR": 0, "percentage": 0, "note": "Local transport & buffer" }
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
      "estimatedDayCostINR": ${Math.round(budgetINR / days)}
    }
  ],
  "hotels": [
    {
      "name": "Real or realistic hotel name",
      "tier": "Budget" | "Comfort" | "Luxury",
      "area": "Neighborhood",
      "pricePerNightINR": 2000,
      "rating": 4.5,
      "amenities": ["Wi-Fi", "Breakfast"],
      "whyRecommended": "Short reason"
    }
  ],
  "flights": [
    {
      "airline": "Carrier or Rail/Bus option",
      "route": "${origin} → Destination",
      "duration": "e.g. 2h 15m",
      "stops": "Non-stop" | "Rail / Bus",
      "estimatedRoundTripPerPersonINR": ${Math.round((budgetINR * 0.3) / travelers)},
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
      "country": "India",
      "matchScore": 88,
      "estimatedTotalINR": 15000,
      "budgetStatus": "Within Budget",
      "reason": "Why it's a great backup option"
    }
  ]
}
Strict Requirements:
- "costPrediction.estimatedTotalINR" MUST be ${budgetINR}, the sum of "costPrediction.breakdown[*].amountINR" MUST equal ${budgetINR}, and the sum of "itinerary[*].estimatedDayCostINR" across all ${days} days MUST equal ${budgetINR}.
- If ₹${budgetINR} is low for flights or hotels (or if ${nights} == 0 nights), plan local train/bus transit, street food, and free/low-cost attractions so the itinerary is realistic for ₹${budgetINR}.
- "itinerary" MUST have exactly ${days} items (Day 1 to Day ${days}).
- "hotels" MUST have 3 options (Budget, Comfort, Luxury).
- "flights" MUST have 2-3 realistic transport options from ${origin}.
- "spots" MUST have 4-5 real Indian landmarks with accurate latitude/longitude numbers.`;

  const models = ['gemini-3.8-flash', 'gemini-2.5-flash'];
  const errors = [];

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
      const matchedCatalog = findCatalogDestination(ai.destination) || null;
      const reconciled = reconcileAiPlanToBudget(ai, {
        budgetINR,
        days,
        travelers,
        localBaseline,
      });

      const normalizedHotels =
        Array.isArray(ai.hotels) && ai.hotels.length > 0
          ? ai.hotels.map((h) => ({
              name: h.name || 'Curated Stay',
              tier: h.tier || 'Comfort',
              area: h.area || ai.destination || localBaseline.destination,
              pricePerNightINR: Number(h.pricePerNightINR) || 2500,
              totalStayINR: nights === 0 ? 0 : (Number(h.pricePerNightINR) || 2500) * nights,
              rating: Number(h.rating) || 4.6,
              amenities: Array.isArray(h.amenities) ? h.amenities : ['Wi-Fi', 'Breakfast'],
              recommended: nights > 0 && String(h.tier || '').toLowerCase() === style,
              whyRecommended: h.whyRecommended || `Curated ${h.tier || 'budget'} option`,
            }))
          : localBaseline.hotels;

      const normalizedFlights =
        Array.isArray(ai.flights) && ai.flights.length > 0
          ? ai.flights.map((f) => {
              const perPerson = Number(f.estimatedRoundTripPerPersonINR) || Math.round((budgetINR * 0.3) / travelers);
              return {
                airline: f.airline || 'Transit Carrier',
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
        lat: matchedCatalog?.lat ?? ai?.spots?.[0]?.lat ?? localBaseline.lat ?? null,
        lng: matchedCatalog?.lng ?? ai?.spots?.[0]?.lng ?? localBaseline.lng ?? null,
        matchScore: Math.min(100, Math.max(1, Number(ai.matchScore) || localBaseline.matchScore)),
        matchReason: ai.matchReason || localBaseline.matchReason,
        bestTimeToVisit: ai.bestTimeToVisit || localBaseline.bestTimeToVisit,
        weatherSummary: ai.weatherSummary || localBaseline.weatherSummary,
        costPrediction: reconciled.costPrediction,
        itinerary: reconciled.itinerary,
        hotels: normalizedHotels,
        flights: normalizedFlights,
        spots: Array.isArray(ai.spots) && ai.spots.length > 0 ? ai.spots : localBaseline.spots,
        alternativePredictions:
          Array.isArray(ai.alternativePredictions) && ai.alternativePredictions.length > 0
            ? ai.alternativePredictions
            : localBaseline.alternativePredictions,
      };
    } catch (err) {
      errors.push(err.message);
    }
  }

  return {
    ...localBaseline,
    source: 'local-fallback',
    modelLabel: 'Smart Local Predictor (Gemini Fallback)',
    fallbackReason: errors.length
      ? `Gemini API unavailable (${errors[errors.length - 1]}) — generated using Smart Local Predictor.`
      : 'Fell back to Smart Local Predictor.',
  };
}
