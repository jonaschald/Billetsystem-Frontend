import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import ForestillingService from '../../../services/forestilling-service';
import {OpretForestilling as OpretForestillingModel} from '../../../models/opret-forestilling.model';

// Beskriver en plads i teatersalen
interface Seat {
  id: number;
  row: string;
  number: number;
  category: 'A' | 'B' | 'C';
  selected: boolean;
  removed: boolean;
  area: 'store-sal' | 'balkon';
  begraensetUdsigt: boolean;
}

@Component({
  selector: 'app-opret-forestilling',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './opret-forestilling.html',
  styleUrl: './opret-forestilling.css',
})

export class OpretForestilling {
  private router = inject(Router);
  private forestillingService = inject(ForestillingService);
  private changeDetectorRef = inject(ChangeDetectorRef);

  // Variabler til at indeholde de oplysninger admin indtaster
  teatersalId = 0;
  titel = '';
  salgsType = -1;
  kortBeskrivelse = '';
  beskrivelse = '';
  billedeUrl = '';

  // Boolean til at holde styr på oprettelse af ny forestilling
  opretter = false;

  // Array lister til at indeholde pladser i salene
  parketSeats: Seat[] = [];
  balconySeats: Seat[] = [];

  // Logger brugeren ud og navigerer til login-siden
  logUd(): void {
    this.router.navigate(['/login']);
  }

  // Henter pladserne i den valgte teatersal
  hentPladser(): void {
    this.parketSeats = [];
    this.balconySeats = [];

    if (this.teatersalId === 0) return;

    this.forestillingService.hentPladser(this.teatersalId).subscribe({
      next: (pladser) => {
        for (const plads of pladser) {
          const seat: Seat = {
            id: plads.id,
            row: plads.raekke,
            number: plads.pladsNummer,
            category: plads.kategori as 'A' | 'B' | 'C',
            selected: false,
            removed: false,
            area: plads.omraade === 'Parket' ? 'store-sal' : 'balkon',
            begraensetUdsigt: plads.begraensetUdsigt,
          };

          if (plads.omraade === 'Parket') {
            this.parketSeats.push(seat);
          } else if (plads.omraade === 'Balkon') {
            this.balconySeats.push(seat);
          }
        }

        // Sorterer pladserne efter række og pladsnummer
        this.parketSeats.sort(
          (a, b) => Number(a.row.slice(1)) - Number(b.row.slice(1)) || a.number - b.number,
        );

        this.balconySeats.sort(
          (a, b) => Number(a.row.slice(1)) - Number(b.row.slice(1)) || a.number - b.number,
        );

        // Opdatere visningen, når pladserne er hentet
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.log('Kunne ikke hente pladser', error);
      },
    });
  }

  // Viser det samlede antal pladser i den valgte teatersal
  get antalPladser(): number {
    return this.parketSeats.length + this.balconySeats.length;
  }

  // Viser hver række 1 gang
  get storeSalRows(): string[] {
    return [...new Set(this.parketSeats.map((seat) => seat.row))];
  }

  // Viser hver balkonrække 1 gang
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
    const allSeats = [...this.parketSeats, ...this.balconySeats];

    allSeats.forEach((seat) => {
      if (seat.selected) {
        seat.removed = true;
        seat.selected = false;
      }
    });
  }

  // Viser antal valgte pladser
  get selectedSeatsCount(): number {
    return [...this.parketSeats, ...this.balconySeats].filter((seat) => seat.selected).length;
  }

  // Viser antal aktive pladser
  get availableSeatsCount(): number {
    return [...this.parketSeats, ...this.balconySeats].filter((seat) => !seat.removed).length;
  }

  // Nulstiller pladskortet, så alle pladser igen er aktive
  resetSeats(): void {
    const allSeats = [...this.parketSeats, ...this.balconySeats];

    allSeats.forEach((seat) => {
      seat.removed = false;
      seat.selected = false;
    });
  }

  // Gemmer billedets filnavn som en billedsti
  vaelgBillede(event: Event): void {
    const input = event.target as HTMLInputElement;
    const billede = input.files?.[0];

    if(billede) {
      this.billedeUrl = '/images/' + billede.name;
    } else {
      this.billedeUrl = '';
    }
  }

  // Opretter en ny forestilling
  opretForestilling(): void {
    // Kontrollere at de obligatoriske felter er udfyldt
    if(!this.titel.trim() ||
      this.teatersalId === 0 ||
      this.salgsType === -1 ||
      !this.kortBeskrivelse.trim() ||
      !this.beskrivelse.trim() ||
      !this.billedeUrl.trim()
    ) {
      alert('Udfyld alle obligatoriske felter');
      return;
    }

    // Samler oplysningerne om forestillingen
    const forestilling: OpretForestillingModel = {
      titel: this.titel,
      teatersalId: this.teatersalId,
      kortBeskrivelse: this.kortBeskrivelse,
      beskrivelse: this.beskrivelse,
      salgsType: this.salgsType,
      billedeUrl: this.billedeUrl
    };

    this.opretter = true;

    // Sender forestilling til backenden
    this.forestillingService.opretForestilling(forestilling).subscribe({
      next: (id) => {
        alert ('Forestillingen er blevet oprettet');
        this.opretter = false;

        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        alert('Forestillingen kunne ikke oprettes');
        this.opretter = false;

        this.changeDetectorRef.detectChanges();
      }
    });
  }

}
