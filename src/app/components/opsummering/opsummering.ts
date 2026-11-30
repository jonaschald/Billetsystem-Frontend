import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookingService, BookingData } from '../../services/booking';

@Component({
  selector: 'app-opsummering',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './opsummering.html',
  styleUrl: './opsummering.css',
})
export class Opsummering {
  booking: BookingData | null;
  customerName = '';
  customerEmail = '';
  customerPhone = '';
  acceptedTerms = false;

  constructor(
    private bookingService: BookingService,
    private router: Router,
  ) {
    this.booking = this.bookingService.getBooking();
  }

  confirmOrder() {
    if (
      !this.booking ||
      !this.customerName.trim() ||
      !this.customerEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.customerEmail) ||
      !this.customerPhone.trim() ||
      !this.acceptedTerms
    ) {
      return;
    }

    // Opretter et midlertidigt bookingnummer
    const bookingNumber = 'DKT-' + Date.now();

    // Gemmer kundens oplysninger sammen med bestillingen
    this.bookingService.saveBooking({
      ...this.booking,
      customerName: this.customerName.trim(),
      customerEmail: this.customerEmail.trim(),
      customerPhone: this.customerPhone.trim(),
      bookingNumber: bookingNumber,
    });

    // Navigerer til bekræftelsessiden
    this.router.navigate(['/ordrebekraeftelse']);
  }
}
