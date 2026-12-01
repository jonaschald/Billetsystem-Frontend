import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BookingService } from '../../services/booking';

// Interface der beskriver en plads i teatret
interface Seat {
  row: number;
  number: number;
  category: 'A' | 'B' | 'C';
  sold: boolean;
  selected: boolean;
}

@Component({
  selector: 'app-billetbestilling',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './billetbestilling.html',
  styleUrl: './billetbestilling.css',
})
export class Billetbestilling implements OnInit, OnDestroy
{
  // Rute til localhost:4200/billetbestilling/opførelsesId
  private route = inject(ActivatedRoute);
  opforelseId = Number(this.route.snapshot.paramMap.get('id'));

  // Liste over alle pladser i teatret
  seats: Seat[] = [];

  // Standard antal billetter
  adultTickets = 2;
  childTickets = 0;

  // Reservationens tid i sekunder (10 minutter)
  reservationTimeLeft = 600;

  // Kontrollerer om reservationen er udløbet
  reservationExpired = false;

  // Gemmer intervallet for nedtællingen
  private timerInterval?: ReturnType<typeof setInterval>;

  constructor(
    private bookingService: BookingService,
    private router: Router,
  ) {
    this.createSeats();
  }

  // Starter reservationens nedtælling
  ngOnInit() {
    this.startReservationTimer();
  }

  // Stopper nedtællingen, når komponenten forlades
  ngOnDestroy() {
    this.stopReservationTimer();
  }

  // Opretter alle pladser i teatersalen
  createSeats() {
    for (let row = 1; row <= 20; row++) {
      for (let number = 1; number <= 21; number++) {
        let category: 'A' | 'B' | 'C';

        // Bestemmer pladsens priskategori
        if (row <= 12) {
          category = number >= 7 && number <= 15 ? 'A' : 'B';
        } else {
          category = 'C';
        }

        // Tilføjer pladsen til listen
        this.seats.push({
          row,
          number,
          category,
          sold: false,
          selected: false,
        });
      }
    }
  }

  // Starter reservationens nedtælling
  startReservationTimer() {
    this.timerInterval = setInterval(() => {
      if (this.reservationTimeLeft > 0) {
        this.reservationTimeLeft--;
      }

      // Kontrollerer om reservationen er udløbet
      if (this.reservationTimeLeft === 0) {
        this.reservationExpired = true;
        this.stopReservationTimer();
      }
    }, 1000);
  }

  // Stopper nedtællingen
  stopReservationTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = undefined;
    }
  }

  // Formaterer tiden som minutter og sekunder
  get reservationTime(): string {
    const minutes = Math.floor(this.reservationTimeLeft / 60);
    const seconds = this.reservationTimeLeft % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  // Øger antallet af voksenbilletter
  increaseAdultTickets() {
    this.adultTickets++;
  }

  // Reducerer antallet af voksenbilletter
  decreaseAdultTickets() {
    if (this.adultTickets > 0) {
      this.adultTickets--;
      this.removeExcessSeats();
    }
  }

  // Øger antallet af børnebilletter
  increaseChildTickets() {
    this.childTickets++;
  }

  // Reducerer antallet af børnebilletter
  decreaseChildTickets() {
    if (this.childTickets > 0) {
      this.childTickets--;
      this.removeExcessSeats();
    }
  }

  // Beregner det samlede antal billetter
  get totalTickets(): number {
    return this.adultTickets + this.childTickets;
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
    if (seat.sold) return;

    if (seat.selected) {
      seat.selected = false;
      return;
    }

    if (this.selectedSeats.length >= this.totalTickets) {
      return;
    }

    seat.selected = true;
  }

  // Henter alle valgte pladser
  get selectedSeats(): Seat[] {
    return this.seats.filter((seat) => seat.selected);
  }

  // Beregner den samlede pris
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

    // Gemmer bestillingsoplysningerne
    this.bookingService.saveBooking({
      adultTickets: this.adultTickets,
      childTickets: this.childTickets,
      selectedSeats: this.selectedSeats.map((seat) => ({
        row: seat.row,
        number: seat.number,
        category: seat.category,
      })),
      totalPrice: this.totalPrice,
    });

    // Navigerer til opsummeringssiden
    this.router.navigate(['/opsummering']);
  }
}
