import { externalBooking } from './external';
import type { BookingProvider } from './types';

export type { BookingProvider };
export const booking: BookingProvider = externalBooking;
