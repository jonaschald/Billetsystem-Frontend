import { Injectable } from '@angular/core';

// Beskriver en valgt plads
export interface BookingSeat {
  row: number;
  number: number;
  category: 'A' | 'B' | 'C';
  area: 'store-sal' | 'balkon';
}

// Indeholder oplysninger om bestillingen
export interface BookingData {
  adultTickets: number;
  childTickets: number;
  selectedSeats: BookingSeat[];
  totalPrice: number;

  // Kundens oplysninger
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;

  // Midlertidigt bookingnummer
  bookingNumber?: string;
}

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  // Gemmer bestillingen midlertidigt
  private bookingData: BookingData | null = null;

  // Gemmer oplysninger om bestillingen
  saveBooking(data: BookingData): void {
    this.bookingData = data;
  }

  // Henter oplysninger om bestillingen
  getBooking(): BookingData | null {
    return this.bookingData;
  }

  // Kontrollerer om der findes en bestilling
  hasBooking(): boolean {
    return this.bookingData !== null;
  }

  // Rydder bestillingen
  clearBooking(): void {
    this.bookingData = null;
  }
}
