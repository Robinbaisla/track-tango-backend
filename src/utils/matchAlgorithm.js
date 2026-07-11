/**
 * Smart Travel Matching Algorithm
 * Calculates compatibility percentage between two travelers based on:
 * - Same destination (30 points)
 * - Overlapping travel dates (20 points)
 * - Age proximity (15 points)
 * - Same city (10 points)
 * - Budget match (10 points)
 * - Travel style match (10 points)
 * - Common interests (5 points)
 */
const calculateMatchPercentage = (
  currentUser,
  otherUser,
  criteria
) => {
  let totalScore = 0;
  const matchReasons = [];

  // 1. Destination Match (30 points)
  if (criteria.destination) {
    const otherBucketList = otherUser.bucketList.map((p) => p.toLowerCase());
    const otherVisited = otherUser.visitedPlaces.map((p) => p.toLowerCase());
    const dest = criteria.destination.toLowerCase();

    if (otherBucketList.includes(dest)) {
      totalScore += 30;
      matchReasons.push(`Both planning ${criteria.destination}`);
    } else if (otherVisited.includes(dest)) {
      totalScore += 15;
      matchReasons.push(`${otherUser.name} has visited ${criteria.destination}`);
    }
  }

  // 2. Age Proximity (15 points)
  const ageDiff = Math.abs(currentUser.age - otherUser.age);
  if (ageDiff <= 2) {
    totalScore += 15;
    matchReasons.push('Similar age group');
  } else if (ageDiff <= 5) {
    totalScore += 10;
    matchReasons.push('Close age range');
  } else if (ageDiff <= 10) {
    totalScore += 5;
  }

  // 3. Same City (10 points)
  if (
    currentUser.city.toLowerCase() === otherUser.city.toLowerCase()
  ) {
    totalScore += 10;
    matchReasons.push(`Both from ${currentUser.city}`);
  }

  // 4. Travel Style Match (10 points)
  if (criteria.travelStyle && otherUser.travelStyles) {
    const styleMatch = otherUser.travelStyles.some(
      (s) => s.toLowerCase() === criteria.travelStyle?.toLowerCase()
    );
    if (styleMatch) {
      totalScore += 10;
      matchReasons.push(`Both enjoy ${criteria.travelStyle}`);
    }
  }

  // 5. Common Interests (up to 15 points)
  const commonInterests = currentUser.interests.filter((i) =>
    otherUser.interests.includes(i)
  );
  if (commonInterests.length > 0) {
    const interestScore = Math.min(commonInterests.length * 3, 15);
    totalScore += interestScore;
    matchReasons.push(
      `${commonInterests.length} common interests: ${commonInterests.slice(0, 3).join(', ')}`
    );
  }

  // 6. Budget Match (10 points) - if both have travel styles indicating budget preference
  if (criteria.budget) {
    const budgetStyles = {
      Budget: ['Budget Backpacking'],
      'Mid-Range': ['Adventure', 'Photography', 'Road Trips', 'Food Explorer'],
      Luxury: ['Luxury'],
    };
    const matchingStyles = budgetStyles[criteria.budget] || [];
    const budgetMatch = otherUser.travelStyles?.some((s) =>
      matchingStyles.includes(s)
    );
    if (budgetMatch) {
      totalScore += 10;
      matchReasons.push('Compatible budget preference');
    }
  }

  // 7. Verification bonus (5 points)
  if (otherUser.isVerified) {
    totalScore += 5;
    matchReasons.push('Verified traveler');
  }

  // 8. Profile completeness bonus (5 points)
  const hasComplete =
    otherUser.bio &&
    otherUser.profileImage &&
    otherUser.interests.length > 0 &&
    otherUser.travelStyles.length > 0;
  if (hasComplete) {
    totalScore += 5;
  }

  // Cap at 100
  const matchPercentage = Math.min(totalScore, 100);

  return {
    userId: otherUser._id.toString(),
    matchPercentage,
    matchReasons,
  };
};

module.exports = { calculateMatchPercentage };
