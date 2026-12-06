// Turns database documents into the simple objects the website uses.
import { dayOffsetFrom, hasStarted, isoDate } from '@/lib/dates';

export function serializeShift(s, extra = {}) {
  // `s.business` is a populated user when we asked for it, otherwise just an id
  const biz = s.business && s.business.fullName !== undefined ? s.business : null;
  return {
    id: String(s._id),
    title: s.title,
    category: s.category,
    description: s.description || '',
    area: s.area || '',
    address: s.address,
    date: isoDate(s.shiftDate),
    dayOffset: dayOffsetFrom(s.shiftDate),
    start: s.startTime,
    end: s.endTime,
    pay: s.payAmount,
    payType: s.payType,
    positions: s.positionsTotal,
    filled: s.positionsFilled,
    dressCode: s.dressCode || '',
    requirements: s.requirements || [],
    perks: s.perks || [],
    autoAccept: !!s.autoAccept,
    status: s.status,
    started: hasStarted(s),
    businessId: String(biz ? biz._id : s.business),
    business: biz?.business?.businessName || biz?.fullName || 'Business',
    businessType: biz?.business?.businessType || '',
    rating: biz?.avgRating || 0,
    reviews: biz?.ratingCount || 0,
    ...extra,
  };
}
