export type FlightStatusEnum =
  | "SCHEDULED"
  | "ON_TIME"
  | "DELAYED"
  | "BOARDING"
  | "DEPARTED"
  | "IN_AIR"
  | "LANDED"
  | "CANCELLED";

export interface FlightStatusDto {
  id: number;
  flightNumber: string;
  airline: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  scheduledDeparture: string;
  revisedDeparture: string | null;
  scheduledArrival: string;
  estimatedArrival: string | null;
  actualArrival: string | null;
  status: FlightStatusEnum;
  statusDisplay: string;
  delayMinutes: number;
  delayReason: string | null;
  cancellationReason: string | null;
  terminal: string | null;
  gate: string | null;
  baggageBelt: string | null;
  progressPercentage: number;
  eventVersion: number;
  lastUpdatedAt: string;
}

export interface FlightNotificationDto {
  id: string;
  flightNumber: string;
  title: string;
  message: string;
  status: FlightStatusEnum;
  read: boolean;
  createdAt: string;
}

export interface UserDto {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: UserDto;
}

export interface AirportOption {
  code: string;
  city: string;
}

export interface FlightSearchResultDto {
  id: number;
  flightNumber: string;
  airline: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  scheduledDeparture: string;
  scheduledArrival: string;
  durationMinutes: number;
  originalFare: number;
  price: number;
  priceChangePercent: number;
  pricingReason: string;
  cabinClass: string;
  availableSeats: number;
  status: FlightStatusEnum;
  statusDisplay: string;
  terminal: string | null;
  gate: string | null;
}

export interface PricingFactorDto {
  label: string;
  adjustmentPercent: number;
  multiplier: number;
  reason: string;
}

export interface PriceBreakdownDto {
  flightId: number;
  flightNumber: string;
  cabinClass: string;
  baseFare: number;
  demandMultiplier: number;
  seasonalMultiplier: number;
  availabilityMultiplier: number;
  combinedMultiplier: number;
  dynamicAdjustment: number;
  currentFare: number;
  minBoundaryFare: number;
  maxBoundaryFare: number;
  priceChangePercent: number;
  factors: PricingFactorDto[];
}

export interface PriceHistoryPointDto {
  date: string;
  baseFare: number;
  calculatedFare: number;
  reason: string;
  recordedAt: string;
}

export interface PriceHistoryResponseDto {
  flightId: number;
  flightNumber: string;
  cabinClass: string;
  days: number;
  currentPrice: number;
  minPrice: number;
  maxPrice: number;
  averagePrice: number;
  points: PriceHistoryPointDto[];
}

export interface PriceFreezeDto {
  id: number;
  lockCode: string;
  flightId: number;
  flightNumber: string;
  cabinClass: string;
  lockedUnitFare: number;
  originalUnitFare: number;
  createdAt: string;
  expiresAt: string;
  remainingSeconds: number;
  active: boolean;
  expired: boolean;
}

export interface PricingRuleDto {
  holidayMultiplier: number;
  peakDemandMultiplier: number;
  lowSeatMultiplier: number;
  lowSeatThreshold: number;
  minMultiplier: number;
  maxMultiplier: number;
  forceHolidayMode: boolean;
  forceHighDemandMode: boolean;
  passengerServiceFee: number;
  convenienceFee: number;
  gstRatePercent: number;
}

export interface HolidayDto {
  id: number;
  holidayName: string;
  startDate: string;
  endDate: string;
  multiplier: number;
  active: boolean;
}

export interface PassengerInput {
  id?: number;
  fullName: string;
  age: number;
  gender: string;
  allocatedFare?: number;
  passengerStatus?: string;
  seatId?: number | null;
  seatNumber?: string | null;
  seatCategory?: string | null;
  seatCharge?: number;
}

export interface FareSummaryDto {
  flightId: number;
  flightNumber: string;
  airline: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  scheduledDeparture: string;
  scheduledArrival: string;
  cabinClass: string;
  passengerCount: number;
  baseFareUnit: number;
  currentFareUnit: number;
  priceFreezeApplied: boolean;
  lockCode: string | null;
  lockedUnitFare: number | null;
  freezeExpiresAt: string | null;
  baseFareTotal: number;
  dynamicAdjustmentTotal: number;
  subtotal: number;
  couponCode: string | null;
  discountAmount: number;
  passengerServiceFee: number;
  convenienceFee: number;
  gstRatePercent: number;
  gstAmount: number;
  seatChargesTotal?: number;
  totalPayable: number;
}

export interface BookingResponseDto {
  id: number;
  bookingReference: string;
  invoiceNumber: string;
  bookingStatus: string;
  flightId: number;
  flightNumber: string;
  airline: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  scheduledDeparture: string;
  scheduledArrival: string;
  cabinClass: string;
  passengerCount: number;
  contactEmail: string;
  contactPhone: string;
  couponCode: string | null;
  baseFareTotal: number;
  dynamicAdjustmentTotal: number;
  subtotal: number;
  discountAmount: number;
  passengerServiceFee: number;
  convenienceFee: number;
  gstAmount: number;
  seatChargesTotal?: number;
  totalPayable: number;
  paymentMethod: string | null;
  paymentStatus: string | null;
  paymentReference: string | null;
  createdAt: string;
  passengers: PassengerInput[];
}

export interface InvoiceDto {
  invoiceNumber: string;
  bookingReference: string;
  invoiceDate: string;
  flightNumber: string;
  airline: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  cabinClass: string;
  passengers: PassengerInput[];
  contactEmail: string;
  contactPhone: string;
  baseFare: number;
  dynamicAdjustment: number;
  subtotal: number;
  couponCode: string | null;
  discountAmount: number;
  passengerServiceFee: number;
  convenienceFee: number;
  taxes: number;
  seatChargesTotal?: number;
  totalPaid: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference: string;
}

export interface CouponDto {
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
}

export type RefundStatus = "PENDING" | "PROCESSING" | "PROCESSED" | "COMPLETED" | "FAILED";
export type CancellationScope = "FULL" | "PARTIAL";

export interface CancellationPreviewDto {
  eligible: boolean;
  ineligibilityReason: string | null;
  bookingId: number;
  bookingReference: string;
  flightNumber: string;
  airline: string;
  origin: string;
  destination: string;
  departureTime: string;
  cancellationScope: CancellationScope;
  policyVersion: number;
  policyName: string;
  originalPaidAmount: number;
  eligiblePaidAmount: number;
  refundPercentage: number;
  calculatedRefundAmount: number;
  cancellationDeduction: number;
  eligibilityExplanation: string;
  passengers: PassengerInput[];
}

export interface RefundDto {
  id: number;
  refundReference: string;
  bookingId: number;
  bookingReference: string;
  flightNumber: string;
  airline: string;
  origin: string;
  destination: string;
  customerEmail: string;
  customerName: string;
  cancellationReason: string;
  comments: string | null;
  cancellationScope: CancellationScope;
  cancellationDate: string;
  amount: number;
  currency: string;
  status: RefundStatus;
  paymentMethod: string | null;
  originalPaymentReference: string | null;
  initiatedAt: string | null;
  processedAt: string | null;
  completedAt: string | null;
  expectedCompletionAt: string | null;
  lastUpdatedAt: string;
  failureReason: string | null;
}

export interface CancellationResponseDto {
  id: number;
  cancellationReference: string;
  bookingId: number;
  bookingReference: string;
  cancellationReason: string;
  comments: string | null;
  cancellationScope: CancellationScope;
  status: string;
  requestedAt: string;
  policyVersion: number;
  originalPaidAmount: number;
  refundPercentage: number;
  calculatedRefundAmount: number;
  cancellationDeduction: number;
  refund: RefundDto;
}

export interface RefundAuditLogDto {
  id: number;
  fromStatus: string | null;
  toStatus: string;
  actorUserId: number | null;
  action: string;
  details: string;
  createdAt: string;
}

export interface AdminRefundSummaryDto {
  totalRequests: number;
  pendingCount: number;
  processingCount: number;
  completedCount: number;
  failedCount: number;
  totalRefundAmount: number;
}

export interface RefundPolicyTierDto {
  id?: number;
  minBookingAgeHours: number;
  maxBookingAgeHours: number | null;
  refundPercentage: number;
  fixedDeduction: number;
}

export interface RefundPolicyDto {
  id: number;
  policyName: string;
  version: number;
  enabled: boolean;
  effectiveDate: string;
  createdAt: string;
  tiers: RefundPolicyTierDto[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface RoomImageDto {
  id: number;
  imageUrl: string;
  caption: string | null;
}

export interface RoomTypeDto {
  id: number;
  hotelId: number;
  roomName: string;
  roomCategory: string;
  description: string;
  maxAdults: number;
  maxChildren: number;
  bedConfiguration: string;
  roomSizeSqft: number;
  roomView: string;
  mealPlan: string;
  breakfastIncluded: boolean;
  pricePerNight: number;
  effectivePricePerNight: number;
  taxesPerNight: number;
  baseStayAmount: number;
  taxesForStay: number;
  serviceFee: number;
  totalStayPrice: number;
  totalInventory: number;
  availableRoomsForStay: number;
  bookable: boolean;
  imageUrl: string | null;
  roomImages: RoomImageDto[];
  amenities: string[];
}

export interface RoomPreferenceDto {
  preferredCategory: string;
  preferredBedConfig: string;
  preferredView: string;
  preferredAmenities: string[];
}

export interface HotelSearchResultDto {
  id: number;
  name: string;
  shortDescription: string;
  destinationCity: string;
  locality: string;
  address: string;
  nearbyLandmark: string | null;
  propertyType: string;
  starRating: number;
  guestRating: number;
  ratingLabel: string;
  reviewCount: number;
  primaryImageUrl: string;
  galleryImages: string[];
  amenities: string[];
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  offerText: string | null;
  offerDiscountPercent: number;
  startingRoomCategory: string;
  startingPricePerNight: number;
  discountedPricePerNight: number;
  taxesAndFeesPerNight: number;
  totalStayPrice: number;
  nights: number;
  availableRooms: number;
}

export interface HotelDetailsDto {
  id: number;
  name: string;
  description: string;
  destinationCity: string;
  locality: string;
  address: string;
  nearbyLandmark: string | null;
  propertyType: string;
  starRating: number;
  guestRating: number;
  ratingLabel: string;
  reviewCount: number;
  primaryImageUrl: string;
  galleryImages: string[];
  amenities: string[];
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  freeCancellation: boolean;
  offerText: string | null;
  offerDiscountPercent: number;
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  adults: number;
  children: number;
  roomTypes: RoomTypeDto[];
}

export interface HotelCouponDto {
  code: string;
  description: string;
  discountType: string;
  discountValue: number;
  maximumDiscount: number | null;
  minimumBookingAmount: number;
  validFrom: string;
  validUntil: string;
  active: boolean;
}

export interface HotelFareSummaryDto {
  hotelId: number;
  hotelName: string;
  hotelLocation: string;
  hotelAddress: string;
  roomTypeId: number;
  roomName: string;
  roomCategory?: string;
  bedConfiguration?: string;
  roomSizeSqft?: number;
  roomView?: string;
  upgradedFromRoomName?: string | null;
  preferenceSnapshot?: string | null;
  mealPlan: string;
  cancellationPolicy: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomCount: number;
  adultCount: number;
  childCount: number;
  availableRooms: number;
  available: boolean;
  pricePerNight: number;
  baseAmount: number;
  offerText: string | null;
  propertyDiscountAmount: number;
  couponCode: string | null;
  couponDiscountAmount: number;
  totalDiscountAmount: number;
  serviceFee: number;
  taxRatePercent: number;
  taxAmount: number;
  totalAmount: number;
}

export interface HotelGuestInput {
  guestName: string;
  email?: string;
  phone?: string;
  guestType: string;
  roomNumber: number;
}

export interface HotelBookingResponseDto {
  id: number;
  bookingReference: string;
  invoiceNumber: string;
  bookingStatus: string;
  paymentStatus: string;
  hotelId: number;
  hotelName: string;
  hotelCity: string;
  hotelLocality: string;
  hotelAddress: string;
  hotelImageUrl: string;
  roomTypeId: number;
  roomName: string;
  roomCategory?: string;
  bedConfiguration?: string;
  roomSizeSqft?: number;
  roomView?: string;
  upgradedFromRoomName?: string | null;
  preferenceSnapshot?: string | null;
  mealPlan: string;
  checkInTime: string;
  checkOutTime: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomCount: number;
  adultCount: number;
  childCount: number;
  pricePerNight: number;
  baseAmount: number;
  propertyDiscountAmount: number;
  couponCode: string | null;
  couponDiscountAmount: number;
  discountAmount: number;
  serviceFee: number;
  taxAmount: number;
  totalAmount: number;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  specialRequests: string | null;
  cancellationPolicy: string;
  paymentMethod: string | null;
  paymentReference: string | null;
  createdAt: string;
  guests: HotelGuestInput[];
}

export interface HotelInvoiceDto {
  invoiceNumber: string;
  bookingReference: string;
  invoiceDate: string;
  hotelName: string;
  hotelAddress: string;
  roomName: string;
  roomCategory?: string;
  bedConfiguration?: string;
  roomView?: string;
  upgradedFromRoomName?: string | null;
  mealPlan: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  roomCount: number;
  adultCount: number;
  childCount: number;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  guests: HotelGuestInput[];
  pricePerNight: number;
  baseAmount: number;
  propertyDiscountAmount: number;
  couponCode: string | null;
  couponDiscountAmount: number;
  serviceFee: number;
  taxAmount: number;
  totalPaid: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference: string;
  cancellationPolicy: string;
}

export interface ReviewReplyDto {
  id: number;
  reviewId: number;
  userId: number | null;
  authorName: string;
  replyText: string;
  seededDemo: boolean;
  owner: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDto {
  id: number;
  targetType: "FLIGHT" | "HOTEL";
  flightId: number | null;
  hotelId: number | null;
  targetLabel: string;
  userId: number | null;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string;
  verifiedBooking: boolean;
  seededDemo: boolean;
  helpfulCount: number;
  votedHelpfulByMe: boolean;
  owner: boolean;
  status: "ACTIVE" | "HIDDEN" | "REMOVED";
  reportCount: number;
  createdAt: string;
  updatedAt: string;
  replies: ReviewReplyDto[];
}

export interface RatingSummaryDto {
  averageRating: number;
  totalReviews: number;
  distribution: Record<string, number>;
}

export interface ReviewListResponseDto {
  summary: RatingSummaryDto;
  content: ReviewDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  canUserReview: boolean;
  eligibilityMessage: string | null;
}

export interface ReviewReportDto {
  id: number;
  reviewId: number;
  reporterName: string;
  reason: string;
  comments: string | null;
  createdAt: string;
}

export interface RecommendedHotelDto {
  id: number;
  name: string;
  location: string;
  propertyType: string;
  guestRating: number;
  pricePerNight: number;
  shortDescription: string;
  imageUrl: string;
  reason: string;
}

export interface PopularDestinationDto {
  name: string;
  searchQuery: string;
  imageUrl: string;
  shortDescription: string;
  reason: string;
}

export interface RecommendedFlightDto {
  id: number;
  airline: string;
  flightNumber: string;
  originCity: string;
  originCode: string;
  destinationCity: string;
  destinationCode: string;
  scheduledDeparture: string;
  scheduledArrival: string;
  durationMinutes: number;
  fare: number;
  availableSeats: number;
}

export interface RecommendationsResponseDto {
  hotels: RecommendedHotelDto[];
  destinations: PopularDestinationDto[];
  flights: RecommendedFlightDto[];
}

export interface SeatDto {
  id: number;
  seatNumber: string;
  rowNumber: number;
  seatLetter: string;
  cabinClass: string;
  seatCategory: string;
  positionType: string;
  price: number;
  exitRow: boolean;
  nonReclining: boolean;
  status: "AVAILABLE" | "OCCUPIED" | "BLOCKED" | "HELD";
  heldByCurrentSession: boolean;
  holdExpiresAt: string | null;
  matchesPreference: boolean;
}

export interface SeatMapResponseDto {
  flightId: number;
  flightNumber: string;
  airline: string;
  originCode: string;
  destinationCode: string;
  aircraftName: string;
  layoutCode: string;
  cabinConfig: string;
  totalRows: number;
  availableCount: number;
  occupiedCount: number;
  savedPreference: string;
  seats: SeatDto[];
}

export interface SeatSelectionValidationDto {
  valid: boolean;
  unavailableSeatIds: number[];
  selectedSeats: SeatDto[];
  totalSeatCharges: number;
  message: string;
}
