import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BestillingsService, BestillingsData } from '../../services/bestilling';

@Component({
  selector: 'app-opsummering',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './opsummering.html',
  styleUrl: './opsummering.css',
})
export class Opsummering {
  bestilling: BestillingsData | null;
  customerName = '';
  customerEmail = '';
  customerPhone = '';
  acceptedTerms = false;

  constructor(
    private bookingService: BestillingsService,
    private router: Router,
  ) {
    this.bestilling = this.bookingService.hentBestilling();
  }

  confirmOrder() {
    if (
      !this.bestilling ||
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
    this.bookingService.gemBestilling({
      ...this.bestilling,
      kundeNavn: this.customerName.trim(),
      kundeEmail: this.customerEmail.trim(),
      kundeTelefon: this.customerPhone.trim(),
      bestillingsNummer: bookingNumber,
    });

    // Navigerer til bekræftelsessiden
    this.router.navigate(['/ordrebekraeftelse']);
  }
}
