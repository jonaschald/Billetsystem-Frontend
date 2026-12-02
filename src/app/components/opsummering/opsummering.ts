
import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookingService, BookingData } from '../../services/booking';

// Definerer komponenten til opsummering af bestillingen
@Component({
  selector: 'app-opsummering',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './opsummering.html',
  styleUrl: './opsummering.css',
})
export class Opsummering {

  // Gemmer oplysninger om den aktuelle bestilling
  booking: BookingData | null;

  // Variabler til kundens kontaktoplysninger
  customerName = '';
  customerEmail = '';
  customerPhone = '';

  // Kontrollerer, om kunden har accepteret handelsbetingelserne
  acceptedTerms = false;

  // Henter bestillingsservice og router
  constructor(
    private bookingService: BookingService,
    private router: Router,
  ) {
    // Henter den aktuelle bestilling fra servicen
    this.booking = this.bookingService.getBooking();
  }

  // Validerer kundeoplysningerne og bekræfter bestillingen
  confirmOrder() {

    // Kontrollerer, at alle obligatoriske oplysninger er udfyldt korrekt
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
