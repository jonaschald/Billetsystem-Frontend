import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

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

@Component({
  selector: 'app-opret-forestilling',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './opret-forestilling.html',
  styleUrl: './opret-forestilling.css',
})
export class OpretForestilling {
  private router = inject(Router);

  storeSalSeats: Seat[] = [];
  balconySeats: Seat[] = [];

  constructor() {
    this.createSeats();
  }

  // Logger brugeren ud og navigerer til login-siden
  logUd(): void {
    this.router.navigate(['/login']);
  }

  // Opretter pladserne i Store Sal og på balkonen
  createSeats(): void {
    this.storeSalSeats = [];
    this.balconySeats = [];

    // Store Sal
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

    // Balkon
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

  // Viser hver række én gang
  get storeSalRows(): string[] {
    return [...new Set(this.storeSalSeats.map((seat) => seat.row))];
  }

  // Viser hver balkonrække én gang
  get balconyRows(): string[] {
    return [...new Set(this.balconySeats.map((seat) => seat.row))];
  }

  // Vælger eller fravælger en plads
  toggleSeat(seat: Seat): void {
    if (seat.removed) return;

    seat.selected = !seat.selected;
  }

  // Fjerner de valgte pladser fra kortet
  removeSelectedSeats(): void {
    const allSeats = [...this.storeSalSeats, ...this.balconySeats];

    allSeats.forEach((seat) => {
      if (seat.selected) {
        seat.removed = true;
        seat.selected = false;
      }
    });
  }

  // Viser antal valgte pladser
  get selectedSeatsCount(): number {
    return [...this.storeSalSeats, ...this.balconySeats].filter((seat) => seat.selected).length;
  }

  // Viser antal aktive pladser
  get availableSeatsCount(): number {
    return [...this.storeSalSeats, ...this.balconySeats].filter((seat) => !seat.removed).length;
  }
}
