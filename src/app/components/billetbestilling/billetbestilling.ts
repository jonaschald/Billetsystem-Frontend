import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';
import { BilletbestillingService } from '../../services/billetbestilling-service';
import { DatePipe } from '@angular/common';

// Beskriver en plads i teatersalen
interface Seat {
  row: number;
  number: number;
  category: 'A' | 'B' | 'C';
  sold: boolean;
  selected: boolean;
  area: 'store-sal' | 'balkon';
}

@Component({
  selector: 'app-billetbestilling',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './billetbestilling.html',
  styleUrl: './billetbestilling.css',
})
export class Billetbestilling implements OnInit, OnDestroy {
  // Rute til localhost:4200/billetbestilling/opførelsesId
  private route = inject(ActivatedRoute);
  opforelseId = Number(this.route.snapshot.paramMap.get('id'));

  private billetbestillingService = inject(BilletbestillingService);

  billetbestilling = this.billetbestillingService.readonlyBilletbestilling;
  loading = this.billetbestillingService.readonlyLoading;
  error = this.billetbestillingService.readonlyError;

  // Pladser i Store Sal
  seats: Seat[] = [];

  // Pladser på balkonen
  balconySeats: Seat[] = [];

  adultTickets = 2;
  childTickets = 0;

  reservationTimeLeft = 600;
  reservationExpired = false;

  private timerInterval?: ReturnType<typeof setInterval>;

  constructor(
    private bookingService: BookingService,
    private router: Router,
  ) {
    this.createSeats();
  }

  ngOnInit() {
    this.startReservationTimer();

    // Henter oplysninger om den valgte opførelse
    this.billetbestillingService.loadBilletbestilling(this.opforelseId);
  }

  ngOnDestroy() {
    this.stopReservationTimer();
  }

  // Opretter pladser i Store Sal og på balkonen
  createSeats() {
    // Store Sal: 20 rækker med 21 pladser
    for (let row = 1; row <= 20; row++) {
      for (let number = 1; number <= 21; number++) {
        let category: 'A' | 'B' | 'C';

        if (row <= 12) {
          category = number >= 7 && number <= 15 ? 'A' : 'B';
        } else {
          category = 'C';
        }

        this.seats.push({
          row,
          number,
          category,
          sold: false,
          selected: false,
          area: 'store-sal',
        });
      }
    }

    // Balkon: 8 rækker med 11 pladser
    for (let row = 1; row <= 8; row++) {
      for (let number = 1; number <= 11; number++) {
        const category: 'B' | 'C' = row === 1 ? 'B' : 'C';

        this.balconySeats.push({
          row,
          number,
          category,
          sold: false,
          selected: false,
          area: 'balkon',
        });
      }
    }
  }

  startReservationTimer() {
    this.timerInterval = setInterval(() => {
      if (this.reservationTimeLeft > 0) {
        this.reservationTimeLeft--;
      }

      if (this.reservationTimeLeft === 0) {
        this.reservationExpired = true;
        this.stopReservationTimer();
      }
    }, 1000);
  }

  stopReservationTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = undefined;
    }
  }

  get reservationTime(): string {
    const minutes = Math.floor(this.reservationTimeLeft / 60);
    const seconds = this.reservationTimeLeft % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  increaseAdultTickets() {
    this.adultTickets++;
  }

  decreaseAdultTickets() {
    if (this.adultTickets > 0) {
      this.adultTickets--;
      this.removeExcessSeats();
    }
  }

  increaseChildTickets() {
    this.childTickets++;
  }

  decreaseChildTickets() {
    if (this.childTickets > 0) {
      this.childTickets--;
      this.removeExcessSeats();
    }
  }

  get totalTickets(): number {
    return this.adultTickets + this.childTickets;
  }

  // Samler valgte pladser fra begge områder
  get selectedSeats(): Seat[] {
    return [...this.seats, ...this.balconySeats].filter((seat) => seat.selected);
  }

  // Fjerner ekstra valgte pladser
  removeExcessSeats() {
    const selected = this.selectedSeats;

    while (selected.length > this.totalTickets) {
      const seat = selected.pop();

      if (seat) {
        seat.selected = false;
      }
    }
  }

  // Vælger eller fravælger en plads
  toggleSeat(seat: Seat) {
    if (seat.sold || this.reservationExpired) return;

    if (seat.selected) {
      seat.selected = false;
      return;
    }

    if (this.selectedSeats.length >= this.totalTickets) {
      return;
    }

    seat.selected = true;
  }

  // Beregner den samlede pris for begge områder
  get totalPrice(): number {
    return this.selectedSeats.reduce((total, seat) => {
      switch (seat.category) {
        case 'A':
          return total + 320;
        case 'B':
          return total + 240;
        case 'C':
          return total + 150;
        default:
          return total;
      }
    }, 0);
  }

  // Gemmer bestillingen og fortsætter til opsummeringssiden
  continueToSummary() {
    if (
      this.reservationExpired ||
      this.totalTickets === 0 ||
      this.selectedSeats.length !== this.totalTickets
    ) {
      return;
    }

    this.bookingService.saveBooking({
      adultTickets: this.adultTickets,
      childTickets: this.childTickets,
      selectedSeats: this.selectedSeats.map((seat) => ({
        row: seat.row,
        number: seat.number,
        category: seat.category,
        area: seat.area,
      })),
      totalPrice: this.totalPrice,
    });

    this.router.navigate(['/opsummering']);
  }
}
