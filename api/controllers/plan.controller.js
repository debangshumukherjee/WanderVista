import prisma from "../lib/prisma.js";
import fetch from "node-fetch";

// --- AMADEUS API CONFIGURATION ---
const AMADEUS_KEY = process.env.AMADEUS_API_KEY;
const AMADEUS_SECRET = process.env.AMADEUS_API_SECRET;

// Function to get an Amadeus API access token
const getAmadeusToken = async () => {
  const response = await fetch(
    "https://test.api.amadeus.com/v1/security/oauth2/token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `grant_type=client_credentials&client_id=${AMADEUS_KEY}&client_secret=${AMADEUS_SECRET}`,
    }
  );
  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Amadeus Token Error:", errorBody);
    throw new Error("Failed to get Amadeus token");
  }
  const data = await response.json();
  return data.access_token;
};

// --- REAL-TIME DATA FETCHING FUNCTIONS ---

// Function to get the IATA code for a city
const getIataCode = async (city, token) => {
  const response = await fetch(
    `https://test.api.amadeus.com/v1/reference-data/locations?subType=CITY&keyword=${encodeURIComponent(
      city
    )}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok) return null;
  const data = await response.json();
  const exactMatch = data.data.find(
    (loc) => loc.name.toLowerCase() === city.toLowerCase()
  );
  return exactMatch?.iataCode || data.data[0]?.iataCode;
};

// Function to get the cheapest flight with retry logic
const getFlightCost = async (origin, destination, token) => {
  const tryFetchFlight = async (departureDate) => {
    const url = `https://test.api.amadeus.com/v2/shopping/flight-offers?originLocationCode=${origin}&destinationLocationCode=${destination}&departureDate=${departureDate}&adults=1&nonStop=true&currencyCode=INR&max=1`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return 0;
    const data = await response.json();
    return parseFloat(data.data[0]?.price?.total || 0);
  };

  // Try fetching for 2 months from now, then 3 months ---
  const dateTwoMonths = new Date();
  dateTwoMonths.setMonth(dateTwoMonths.getMonth() + 2);
  const departureDate1 = dateTwoMonths.toISOString().split("T")[0];

  let cost = await tryFetchFlight(departureDate1);

  if (cost === 0) {
    console.log(
      `No flights found for ${departureDate1}. Retrying for next month...`
    );
    const dateThreeMonths = new Date();
    dateThreeMonths.setMonth(dateThreeMonths.getMonth() + 3);
    const departureDate2 = dateThreeMonths.toISOString().split("T")[0];
    cost = await tryFetchFlight(departureDate2);
  }

  return cost;
};

// Function to get average hotel cost
const getHotelCost = async (cityCode, budget, token) => {
  const starRatings = { budget: "1,2,3", mid: "3,4", luxury: "5" };
  const response = await fetch(
    `https://test.api.amadeus.com/v3/shopping/hotel-offers?cityCode=${cityCode}&ratings=${starRatings[budget]}&currency=INR&paymentPolicy=NONE&includeClosed=false&bestRateOnly=true`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok) return 0;
  const data = await response.json();
  if (!data.data || data.data.length === 0) return 0;

  const prices = data.data
    .slice(0, 5)
    .map((offer) => parseFloat(offer.offers[0].price.total));
  const averagePrice =
    prices.reduce((sum, price) => sum + price, 0) / prices.length;
  return averagePrice;
};

// --- STATIC COST MODEL & HELPER FUNCTIONS ---
const costModel = {
  dailyExpenses: { budget: 2000, mid: 4000, luxury: 10000 },
  activityMultiplier: { adventure: 1.3, shopping: 1.2, nightlife: 1.25 },
  destinationMultiplier: { default: 1, europe: 1.8, usa: 1.6, se_asia: 0.8 },
};

const isInternational = (destination) => {
  const internationalKeywords = [
    "europe",
    "usa",
    "asia",
    "london",
    "paris",
    "dubai",
    "singapore",
    "new york",
    "japan",
    "bali",
  ];
  return internationalKeywords.some((keyword) =>
    destination.toLowerCase().includes(keyword)
  );
};

const getDestinationMultiplier = (destination) => {
  const lowerDest = destination.toLowerCase();
  if (lowerDest.includes("europe"))
    return costModel.destinationMultiplier.europe;
  if (lowerDest.includes("usa") || lowerDest.includes("new york"))
    return costModel.destinationMultiplier.usa;
  if (
    lowerDest.includes("asia") ||
    lowerDest.includes("singapore") ||
    lowerDest.includes("japan") ||
    lowerDest.includes("bali")
  )
    return costModel.destinationMultiplier.se_asia;
  return costModel.destinationMultiplier.default;
};

// --- MAIN CONTROLLER FUNCTION ---
export const calculateTrip = async (req, res) => {
  const {
    destination,
    departure,
    duration,
    travelers,
    budget,
    accommodation,
    activities = [],
  } = req.body;
  const tokenUserId = req.userId;

  if (
    !AMADEUS_KEY ||
    !AMADEUS_SECRET ||
    AMADEUS_KEY === "YOUR_AMADEUS_API_KEY"
  ) {
    return res.status(500).json({
      message: "Amadeus API credentials are not configured on the server.",
    });
  }

  try {
    const token = await getAmadeusToken();

    const departureIata = await getIataCode(departure || "Mangaluru", token);
    const destinationIata = await getIataCode(destination, token);

    if (!departureIata) {
      return res.status(400).json({
        message: `Could not find the departure city: "${
          departure || "Mangaluru"
        }". Please try a different city.`,
      });
    }
    if (!destinationIata) {
      return res.status(400).json({
        message: `Could not find the destination city: "${destination}". Please try a different city.`,
      });
    }

    const [flightCostPerPerson, hotelNightlyCost] = await Promise.all([
      getFlightCost(departureIata, destinationIata, token),
      getHotelCost(destinationIata, budget, token),
    ]);

    const fallbackFlight = isInternational(destination) ? 40000 : 8000;
    const finalFlightCost =
      flightCostPerPerson > 0 ? flightCostPerPerson : fallbackFlight;
    const finalHotelCost = hotelNightlyCost > 0 ? hotelNightlyCost : 5000;

    const numTravelers = parseInt(travelers);
    const numDuration = parseInt(duration);
    const destinationMult = getDestinationMultiplier(destination);

    const totalTransportationCost = finalFlightCost * numTravelers;
    const totalAccommodationCost = finalHotelCost * numDuration;

    let dailyCostPerPerson = costModel.dailyExpenses[budget] * destinationMult;
    if (activities.includes("adventure"))
      dailyCostPerPerson *= costModel.activityMultiplier.adventure;
    if (activities.includes("shopping"))
      dailyCostPerPerson *= costModel.activityMultiplier.shopping;
    if (activities.includes("nightlife"))
      dailyCostPerPerson *= costModel.activityMultiplier.nightlife;
    const totalDailyExpenses = dailyCostPerPerson * numDuration * numTravelers;

    const totalCost =
      totalAccommodationCost + totalTransportationCost + totalDailyExpenses;

    if (tokenUserId) {
      await prisma.tripPlan.create({
        data: {
          destination,
          budget: totalCost,
          travelers: numTravelers,
          style: budget,
          result: JSON.stringify({
            total: totalCost,
            accommodation: totalAccommodationCost,
            transportation: totalTransportationCost,
            activities: totalDailyExpenses,
          }),
          userId: tokenUserId,
        },
      });
    }

    res.status(200).json({
      total: Math.round(totalCost),
      accommodation: Math.round(totalAccommodationCost),
      transportation: Math.round(totalTransportationCost),
      activities: Math.round(totalDailyExpenses),
    });
  } catch (err) {
    console.error("Calculation Error:", err);
    res.status(500).json({
      message:
        "Failed to calculate trip cost. Please ensure API keys are correct and the server can reach external services.",
    });
  }
};
