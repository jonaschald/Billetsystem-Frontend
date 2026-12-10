
import { Component, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';

// Beskriver en valgt plads i bestillingen
interface BookingSeat {
  id: string;
  row: string;
  number: number;
  category: 'A' | 'B' | 'C';
  price: number;
}

// Beskriver bestillingsdata
interface BookingData {
  seats: BookingSeat[];
  voksenAntal: number;
  boernAntal: number;
  samletBeloeb: number;
  kundeNavn?: string;
  kundeEmail?: string;
  kundeTelefon?: string;
  bestillingsNummer?: string;
}

// Definerer billetkontrollørens opsummeringsside
@Component({
  selector: 'app-billetkontrollor-opsummering',
  standalone: true,
  imports: [FormsModule, DatePipe],
  styleUrl: './billetkontrollor-opsummering.css',
  templateUrl: './billetkontrollor-opsummering.html',
})
export class BilletkontrollorOpsummering implements OnInit {
  private forestillingService = inject(ForestillingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly forestilling = this.forestillingService.readonlyForestillingDetaljer;

  readonly opfoerelseId = Number(
    this.route.snapshot.paramMap.get('opfoerelseId')
  );

  readonly valgtOpfoerelse = computed(
    () =>
      this.forestilling()?.opfoerelser?.find(
        (opfoerelse) => opfoerelse.id === this.opfoerelseId
      ) ?? null
  );

  readonly loading = this.forestillingService.readonlyLoading;
  readonly error = this.forestillingService.readonlyError;

  bookingData: BookingData = {
    seats: [],
    voksenAntal: 0,
    boernAntal: 0,
    samletBeloeb: 0,
  };

  kundeNavn = '';
  kundeEmail = '';
  kundeTelefon = '';

  betalingErRegistreret = false;
  bestillingGodkendt = false;

  ngOnInit(): void {
    const forestillingId = Number(
      this.route.snapshot.paramMap.get('forestillingId')
    );

    if (forestillingId > 0) {
      this.forestillingService.loadDetaljer(forestillingId);
    }

    this.loadBookingData();
  }

  loadBookingData(): void {
    const savedBooking = sessionStorage.getItem('billetkontrollorBooking');

    if (!savedBooking) {
      return;
    }

    try {
      this.bookingData = JSON.parse(savedBooking) as BookingData;
    } catch {
      this.bookingData = {
        seats: [],
        voksenAntal: 0,
        boernAntal: 0,
        samletBeloeb: 0,
      };
    }
  }

  get selectedSeatsCount(): number {
    return this.bookingData.seats.length;
  }

  tilbageTilDetaljer(): void {
    const forestillingId = Number(
      this.route.snapshot.paramMap.get('forestillingId')
    );

    this.router.navigate(['/billetkontrollor-detaljer', forestillingId]);
  }

  kanBestille(): boolean {
    return (
      this.kundeNavn.trim().length > 0 &&
      this.kundeEmail.trim().length > 0 &&
      this.kundeTelefon.trim().length > 0 &&
      this.bestillingGodkendt &&
      this.selectedSeatsCount > 0
    );
  }

  bestil(): void {
    if (!this.kanBestille()) {
      return;
    }

    const bookingWithCustomer: BookingData = {
      ...this.bookingData,
      kundeNavn: this.kundeNavn.trim(),
      kundeEmail: this.kundeEmail.trim(),
      kundeTelefon: this.kundeTelefon.trim(),
      bestillingsNummer: `BK-${Date.now()}`,
    };

    sessionStorage.setItem(
      'billetkontrollorBooking',
      JSON.stringify(bookingWithCustomer)
    );

    this.router.navigate([
      '/billetkontrollor-ordrebekraeftelse',
      this.route.snapshot.paramMap.get('forestillingId'),
      this.opfoerelseId,
    ]);
  }
}
