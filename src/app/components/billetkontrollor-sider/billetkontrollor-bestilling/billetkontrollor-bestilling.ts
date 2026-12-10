import { Component, computed, inject, OnDestroy, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';

// Beskriver en plads i teatersalen
interface Seat {
  id: string;
  row: string;
  number: number;
  category: 'A' | 'B' | 'C';
  selected: boolean;
  removed: boolean;
  area: 'store-sal' | 'balkon';
}

// Definerer komponenten til billetkontrollørens bestillingsside
@Component({
  selector: 'app-billetkontrollor-bestilling',
  standalone: true,
  imports: [DatePipe],
  styleUrl: './billetkontrollor-bestilling.css',
  templateUrl: './billetkontrollor-bestilling.html',
})
export class BilletkontrollorBestilling implements OnInit, OnDestroy {
  private forestillingService = inject(ForestillingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Henter oplysninger om den valgte forestilling
  readonly forestilling = this.forestillingService.readonlyForestillingDetaljer;

  // Henter ID på den valgte opførelse
  readonly opfoerelseId = Number(this.route.snapshot.paramMap.get('opfoerelseId'));

  // Finder den valgte opførelse
  readonly valgtOpfoerelse = computed(
    () =>
      this.forestilling()?.opfoerelser?.find((opfoerelse) => opfoerelse.id === this.opfoerelseId) ??
      null,
  );

  // Henter indlæsningsstatus
  readonly loading = this.forestillingService.readonlyLoading;

  // Henter eventuelle fejl
  readonly error = this.forestillingService.readonlyError;

  // Gemmer pladserne i Store Sal og på balkonen
  storeSalSeats: Seat[] = [];
  balconySeats: Seat[] = [];

  // Gemmer antal voksenbilletter og børnebilletter
  voksenAntal = 0;
  boernAntal = 0;

  // Starter reservationens nedtælling på 10 minutter
  remainingSeconds = 600;
  private countdownInterval?: ReturnType<typeof setInterval>;

  // Opretter pladserne, når komponenten oprettes
  constructor() {
    this.createSeats();
  }

  // Henter forestillingen og starter nedtællingen
  ngOnInit(): void {
    const forestillingId = Number(this.route.snapshot.paramMap.get('forestillingId'));

    if (forestillingId > 0) {
      this.forestillingService.loadDetaljer(forestillingId);
    }

    this.startCountdown();
  }

  // Stopper nedtællingen, når komponenten forlades
  ngOnDestroy(): void {
    this.stopCountdown();
  }

  // Starter reservationens nedtælling
  startCountdown(): void {
    this.stopCountdown();

    this.countdownInterval = setInterval(() => {
      if (this.remainingSeconds > 0) {
        this.remainingSeconds--;
      } else {
        this.stopCountdown();
      }
    }, 1000);
  }

  // Stopper reservationens nedtælling
  stopCountdown(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = undefined;
    }
  }

  // Viser den resterende tid som minutter og sekunder
  get countdownDisplay(): string {
    const minutes = Math.floor(this.remainingSeconds / 60);
    const seconds = this.remainingSeconds % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  // Øger antallet af voksenbilletter
  plusVoksen(): void {
    this.voksenAntal++;
  }

  // Mindsker antallet af voksenbilletter
  minusVoksen(): void {
    if (this.voksenAntal > 0 && this.samletBilletAntal > this.selectedSeatsCount) {
      this.voksenAntal--;
    }
  }

  // Øger antallet af børnebilletter
  plusBoern(): void {
    this.boernAntal++;
  }

  // Mindsker antallet af børnebilletter
  minusBoern(): void {
    if (this.boernAntal > 0 && this.samletBilletAntal > this.selectedSeatsCount) {
      this.boernAntal--;
    }
  }

  // Viser det samlede antal billetter
  get samletBilletAntal(): number {
    return this.voksenAntal + this.boernAntal;
  }

  // Henter prisen for en sædekategori
  getSeatPrice(category: 'A' | 'B' | 'C'): number {
    const prices = {
      A: 320,
      B: 240,
      C: 150,
    };

    return prices[category];
  }

  // Henter prisen for en valgt plads
  getSeatTotalPrice(seat: Seat): number {
    return this.getSeatPrice(seat.category);
  }

  // Beregner den samlede pris for alle valgte pladser
  get samletBeloeb(): number {
    return this.selectedSeats.reduce((total, seat) => total + this.getSeatPrice(seat.category), 0);
  }

  // Opretter pladserne i Store Sal og på balkonen
  createSeats(): void {
    this.storeSalSeats = [];
    this.balconySeats = [];

    // Opretter pladserne i Store Sal
    for (let row = 1; row <= 16; row++) {
      for (let number = 1; number <= 21; number++) {
        let category: 'A' | 'B' | 'C' = 'B';

        if (row >= 5 && row <= 12) {
          category = 'A';
        }

        this.storeSalSeats.push({
          id: `R${row}-${number}`,
          row: `R${row}`,
          number,
          category,
          selected: false,
          removed: false,
          area: 'store-sal',
        });
      }
    }

    // Opretter pladserne på balkonen
    for (let row = 1; row <= 8; row++) {
      for (let number = 1; number <= 11; number++) {
        const category: 'A' | 'B' | 'C' = row === 1 ? 'B' : 'C';

        this.balconySeats.push({
          id: `B${row}-${number}`,
          row: `B${row}`,
          number,
          category,
          selected: false,
          removed: false,
          area: 'balkon',
        });
      }
    }
  }

  // Viser hver række i Store Sal én gang
  get storeSalRows(): string[] {
    return [...new Set(this.storeSalSeats.map((seat) => seat.row))];
  }

  // Viser hver balkonrække én gang
  get balconyRows(): string[] {
    return [...new Set(this.balconySeats.map((seat) => seat.row))];
  }

  // Vælger eller fravælger en plads inden for billetantallet
  toggleSeat(seat: Seat): void {
    if (seat.removed) return;

    if (seat.selected) {
      seat.selected = false;
      return;
    }

    if (this.selectedSeatsCount < this.samletBilletAntal) {
      seat.selected = true;
    }
  }

  // Henter alle valgte pladser
  get selectedSeats(): Seat[] {
    return [...this.storeSalSeats, ...this.balconySeats].filter((seat) => seat.selected);
  }

  // Viser antal valgte pladser
  get selectedSeatsCount(): number {
    return this.selectedSeats.length;
  }

  // Viser antal aktive pladser
  get availableSeatsCount(): number {
    return [...this.storeSalSeats, ...this.balconySeats].filter((seat) => !seat.removed).length;
  }

  // Gemmer bestillingen og navigerer til opsummeringen
  gaaVidere(): void {
    if (this.remainingSeconds === 0) return;
    if (this.samletBilletAntal === 0) return;
    if (this.selectedSeatsCount !== this.samletBilletAntal) return;

    const bookingData = {
      seats: this.selectedSeats.map((seat) => ({
        id: seat.id,
        row: seat.row,
        number: seat.number,
        category: seat.category,
        price: this.getSeatPrice(seat.category),
      })),
      voksenAntal: this.voksenAntal,
      boernAntal: this.boernAntal,
      samletBeloeb: this.samletBeloeb,
    };

    sessionStorage.setItem('billetkontrollorBooking', JSON.stringify(bookingData));

    const forestillingId = Number(this.route.snapshot.paramMap.get('forestillingId'));

    this.stopCountdown();

    this.router.navigate(['/billetkontrollor-opsummering', forestillingId, this.opfoerelseId]);
  }

  // Navigerer tilbage til forestillingens detaljer
  tilbageTilDetaljer(): void {
    const forestillingId = Number(this.route.snapshot.paramMap.get('forestillingId'));

    this.router.navigate(['/billetkontrollor-detaljer', forestillingId]);
  }
}
