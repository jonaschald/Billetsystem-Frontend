import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import ForestillingService from '../../../services/forestilling-service';
import { OpretForestilling as OpretForestillingModel } from '../../../models/opret-forestilling.model';

// Beskriver en plads på pladskortet
interface PladsTilPladskort {
  id: number;
  raekke: string;
  pladsNummer: number;
  kategori: 'A' | 'B' | 'C';
  omraade: 'store-sal' | 'balkon';
  begraensetUdsigt: boolean;
}

@Component({
  selector: 'app-opret-forestilling',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './opret-forestilling.html',
  styleUrl: './opret-forestilling.css',
})

export class OpretForestilling
{
  private router = inject(Router);
  private forestillingService = inject(ForestillingService);
  private changeDetectorRef = inject(ChangeDetectorRef);

  // Indeholder de oplysninger, administratoren indtaster
  teatersalId = 0;
  titel = '';
  salgsType = -1;
  kortBeskrivelse = '';
  beskrivelse = '';
  billedeUrl = '';

  // Holder styr på, om en forestilling er ved at blive oprettet
  opretter = false;

  // Lister med pladser i parket og på balkon
  parketPladser: PladsTilPladskort[] = [];
  balkonPladser: PladsTilPladskort[] = [];

  // Logger brugeren ud og navigerer til login-siden
  logUd(): void {
    this.router.navigate(['/login']);
  }

  // Henter pladserne i den valgte teatersal
  hentPladser(): void {
    this.parketPladser = [];
    this.balkonPladser = [];

    if (this.teatersalId === 0) return;

    this.forestillingService.hentPladser(this.teatersalId).subscribe({
      next: (pladser) => {
        for (const plads of pladser) {
          const pladsTilPladskort: PladsTilPladskort = {
            id: plads.id,
            raekke: plads.raekke,
            pladsNummer: plads.pladsNummer,
            kategori: plads.kategori as 'A' | 'B' | 'C',
            omraade: plads.omraade === 'Parket' ? 'store-sal' : 'balkon',
            begraensetUdsigt: plads.begraensetUdsigt,
          };

          if (plads.omraade === 'Parket') {
            this.parketPladser.push(pladsTilPladskort);
          } else if (plads.omraade === 'Balkon') {
            this.balkonPladser.push(pladsTilPladskort);
          }
        }

        // Sorterer pladserne efter række og pladsnummer
        this.parketPladser.sort(
          (a, b) =>
            Number(a.raekke.slice(1)) - Number(b.raekke.slice(1)) || a.pladsNummer - b.pladsNummer,
        );

        this.balkonPladser.sort(
          (a, b) =>
            Number(a.raekke.slice(1)) - Number(b.raekke.slice(1)) || a.pladsNummer - b.pladsNummer,
        );

        // Opdaterer visningen, når pladserne er hentet
        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        console.log('Kunne ikke hente pladser', error);
      },
    });
  }

  // Viser det samlede antal pladser i den valgte teatersal
  get antalPladser(): number {
    return this.parketPladser.length + this.balkonPladser.length;
  }

  // Henter hvert rækkenummer i parket én gang
  get parketRaekker(): string[] {
    return [...new Set(this.parketPladser.map((plads) => plads.raekke))];
  }

  // Henter hvert rækkenummer på balkonen én gang
  get balkonRaekker(): string[] {
    return [...new Set(this.balkonPladser.map((plads) => plads.raekke))];
  }

  // Gemmer billedets filnavn som en billedsti
  vaelgBillede(event: Event): void {
    const input = event.target as HTMLInputElement;
    const billede = input.files?.[0];

    if (billede) {
      this.billedeUrl = '/images/' + billede.name;
    } else {
      this.billedeUrl = '';
    }
  }

  // Fjerner det valgte billede og nulstiller billedfeltet
  fjernBillede(input: HTMLInputElement): void {
    this.billedeUrl = '';
    input.value = '';
  }

  // Opretter en ny forestilling
  opretForestilling(): void {
    // Kontrollerer, at de obligatoriske felter er udfyldt
    if (
      !this.titel.trim() ||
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
      billedeUrl: this.billedeUrl,
    };

    this.opretter = true;

    // Sender forestillingen til backenden
    this.forestillingService.opretForestilling(forestilling).subscribe({
      next: (id) => {
        alert('Forestillingen er blevet oprettet');
        this.opretter = false;

        this.changeDetectorRef.detectChanges();
      },
      error: (error) => {
        alert('Forestillingen kunne ikke oprettes');
        this.opretter = false;

        this.changeDetectorRef.detectChanges();
      },
    });
  }
}
