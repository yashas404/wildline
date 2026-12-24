const CONDITION_BOOSTS = {
  'Human Conflict': 20,
  Injured: 15,
  Trapped: 15,
  'Inside Home': 10,
  Roadside: 5,
};

export function getConditionBoost(conditions = []) {
  return conditions.reduce((sum, cond) => sum + (CONDITION_BOOSTS[cond] || 0), 0);
}

/**
 * Dynamic Urgency Ranking Engine
 * - Base score = species priority_score (88 for unidentified 0–33% Snake)
 * - Condition boost: Human Conflict +20, Injured +15, Inside Home +10, Roadside +5
 * - Uncertainty buffer: +8 if "Could be a lookalike" is checked
 * - Wait-time aging: +2 per 10 minutes elapsed while Open
 * - Display capped at 100 (raw score used for tie-breaking)
 * - Final tier: >= 85 P1, 60–84 P2, < 60 P3
 */
export function computeUrgency(ticket, nowMs = Date.now()) {
  const baseScore = Number(ticket.baseScore) || 0;
  const conditions = Array.isArray(ticket.conditions) ? ticket.conditions : [];
  const lookalikeBuffer = ticket.isLookalike ? 8 : 0;

  let waitBoost = 0;
  let elapsedMinutes = 0;
  if (ticket.status === 'Open' && ticket.createdAt) {
    const createdMs = new Date(ticket.createdAt).getTime();
    if (Number.isFinite(createdMs)) {
      elapsedMinutes = Math.max(0, Math.floor((nowMs - createdMs) / 60000));
      waitBoost = Math.floor(elapsedMinutes / 10) * 2;
    }
  }

  const conditionParts = [];
  let conditionTotal = 0;
  for (const cond of conditions) {
    const boost = CONDITION_BOOSTS[cond] || 0;
    if (boost > 0) {
      conditionTotal += boost;
      conditionParts.push(`${cond} +${boost}`);
    }
  }

  const rawScore = baseScore + conditionTotal + lookalikeBuffer + waitBoost;
  const urgencyScore = Math.min(100, rawScore);

  let tier = 'P3';
  if (ticket.isPrecautionaryP1 || urgencyScore >= 85) {
    tier = 'P1';
  } else if (urgencyScore >= 60) {
    tier = 'P2';
  }

  const breakdownParts = [`Base ${baseScore}`, ...conditionParts];
  if (lookalikeBuffer > 0) {
    breakdownParts.push(`Unverified +${lookalikeBuffer}`);
  }
  if (waitBoost > 0) {
    breakdownParts.push(`Wait +${waitBoost}`);
  }

  return {
    baseScore,
    conditionTotal,
    lookalikeBuffer,
    waitBoost,
    elapsedMinutes,
    rawScore,
    urgencyScore,
    tier,
    breakdown: breakdownParts.join(' · '),
  };
}

/**
 * Sort Open tickets by raw urgencyScore descending, oldest timestamp breaking ties.
 */
export function sortTicketsByUrgency(tickets, nowMs = Date.now()) {
  return [...tickets]
    .map((ticket) => ({
      ...ticket,
      urgency: computeUrgency(ticket, nowMs),
    }))
    .sort((a, b) => {
      // Display score first (capped at 100), then raw score, then oldest timestamp
      if (b.urgency.urgencyScore !== a.urgency.urgencyScore) {
        return b.urgency.urgencyScore - a.urgency.urgencyScore;
      }
      if (b.urgency.rawScore !== a.urgency.rawScore) {
        return b.urgency.rawScore - a.urgency.rawScore;
      }
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
}

export function formatRelativeTime(isoString, nowMs = Date.now()) {
  const ms = new Date(isoString).getTime();
  if (!Number.isFinite(ms)) return 'Just now';
  const diffMin = Math.max(0, Math.floor((nowMs - ms) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const hrs = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return mins > 0 ? `${hrs}h ${mins}m ago` : `${hrs}h ago`;
}

export function formatTimestamp(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function buildPhoneHref(phone) {
  if (!phone) return 'tel:112';
  const first = String(phone).split('/')[0].replace(/[^\d+]/g, '');
  return `tel:${first || '112'}`;
}

export function buildWhatsAppHref(ticket, urgency) {
  const rawPhone = String(ticket.contactPhone || '').split('/')[0].replace(/\D/g, '');
  const waPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
  const coords = `${Number(ticket.lat).toFixed(5)}, ${Number(ticket.lng).toFixed(5)}`;
  const conditions = (ticket.conditions || []).join(', ') || 'Reported sighting';
  const lines = [
    `*WildLine Rescue Dispatch — Tumakuru South*`,
    `Priority: ${ticket.isPrecautionaryP1 ? 'PRECAUTIONARY P1' : urgency?.tier || 'P2'} (${urgency?.urgencyScore ?? ticket.baseScore}/100)`,
    `Species: ${ticket.speciesName}`,
    `Confidence: ${ticket.confidenceLabel} (${ticket.confidence}%)`,
    `Condition: ${conditions}`,
    `Location: ${ticket.locality} (${coords})`,
    `Map: https://www.google.com/maps?q=${coords}`,
  ];
  if (ticket.note) lines.push(`Note: ${ticket.note}`);
  const text = encodeURIComponent(lines.join('\n'));
  return waPhone ? `https://wa.me/${waPhone}?text=${text}` : `https://wa.me/?text=${text}`;
}
