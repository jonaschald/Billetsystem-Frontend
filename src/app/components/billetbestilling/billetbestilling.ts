import { ChangeDetectorRef, Component, effect, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BestillingsService } from '../../services/bestilling-service';
import { BilletbestillingService } from '../../services/billetbestilling-service';
import { DatePipe } from '@angular/common';
import { Plads } from '../../models/plads.model';

// Beskriver en plads i teatersalen
interface IPlads {
  id: number;
  raekke: number;
  pladsNummer: number;
  kategori: 'A' | 'B' | 'C';
  solgt: boolean;
  erValgt: boolean;
  omraade: 'Parket' | 'Balkon';
  pris: number;
  farve: string;
  begraensetUdsigt: boolean;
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
  private rute = inject(ActivatedRoute);
  opfoerelseId = Number(this.rute.snapshot.paramMap.get('id'));

  private billetbestillingService = inject(BilletbestillingService);
  billetbestilling = this.billetbestillingService.readonlyBilletbestilling;
  loading = this.billetbestillingService.readonlyLoading;
  error = this.billetbestillingService.readonlyError;

  // Pladser i Parket
  parketPladser: IPlads[] = [];

  // Pladser på balkonen
  balkonPladser: IPlads[] = [];

  voksenBilletter = 2;
  boerneBilletter = 0;

  reservationTidTilbage = 600;
  reservationUdloebet = false;

  private tidsInterval?: ReturnType<typeof setInterval>;
  private changeDetector = inject(ChangeDetectorRef);

  constructor(
    private bestillingsService: BestillingsService,
    private router: Router,
  ) {
    effect(() => {
      const data = this.billetbestilling();

      if (data) {
        this.hentPladser(data.pladser);
      }
    });
  }

  ngOnInit() {
    this.startReservationTimer();

    // Henter oplysninger om den valgte opførelse
    this.billetbestillingService.hentBilletbestilling(this.opfoerelseId);
  }

  ngOnDestroy() {
    this.stopReservationTimer();
  }

  // Henter pladser fra databasen og pådeler dem i parket og balkon
  hentPladser(pladser: Plads[]): void {
    this.parketPladser = [];
    this.balkonPladser = [];

    for (const plads of pladser) {
      const cPlads: IPlads = {
        id: plads.id,
        raekke: Number(plads.raekke.replace(/[RB]/g, '')),
        pladsNummer: plads.pladsNummer,
        kategori: plads.kategori as 'A' | 'B' | 'C',
        solgt: plads.erSolgt,
        erValgt: false,
        omraade: plads.omraade as 'Parket' | 'Balkon',
        pris: plads.pris,
        farve: plads.farve,
        begraensetUdsigt: plads.begraensetUdsigt,
      };

      if (plads.omraade === 'Parket') {
        this.parketPladser.push(cPlads);
      } else if (plads.omraade === 'Balkon') {
        this.balkonPladser.push(cPlads);
      }
    }

    // Sortere pladser efter række og pladsnummer
    this.parketPladser.sort((a, b) => a.raekke - b.raekke || a.pladsNummer - b.pladsNummer);
    this.balkonPladser.sort((a, b) => a.raekke - b.raekke || a.pladsNummer - b.pladsNummer);
  }

  get parketRaekker(): number[] {
    return [...new Set(this.parketPladser.map((plads) => plads.raekke))].sort((a, b) => a - b);
  }

  get balkonRaekker(): number[] {
    return [...new Set(this.balkonPladser.map((plads) => plads.raekke))].sort((a, b) => a - b);
  }

  startReservationTimer() {
    this.tidsInterval = setInterval(() => {
      if (this.reservationTidTilbage > 0) {
        this.reservationTidTilbage--;
      }

      if (this.reservationTidTilbage === 0) {
        this.reservationUdloebet = true;
        this.stopReservationTimer();
      }

      // Opdaterer visningen af timeren hvert sekund
      this.changeDetector.detectChanges();
    }, 1000);
  }

  stopReservationTimer() {
    if (this.tidsInterval) {
      clearInterval(this.tidsInterval);
      this.tidsInterval = undefined;
    }
  }

  get reservationsTid(): string {
    const minutter = Math.floor(this.reservationTidTilbage / 60);
    const sekunder = this.reservationTidTilbage % 60;

    return `${minutter}:${sekunder.toString().padStart(2, '0')}`;
  }

  tilfoejVoksenBillet() {
    this.voksenBilletter++;
  }

  fjernVoksenBillet() {
    if (this.voksenBilletter > 0) {
      this.voksenBilletter--;
      this.fjernOverskydendePladser();
    }
  }

  tilfoejBoerneBillet() {
    this.boerneBilletter++;
  }

  fjernBoerneBillet() {
    if (this.boerneBilletter > 0) {
      this.boerneBilletter--;
      this.fjernOverskydendePladser();
    }
  }

  get antalBilletter(): number {
    return this.voksenBilletter + this.boerneBilletter;
  }

  // Samler valgte pladser fra begge områder
  get valgtePladser(): IPlads[] {
    return [...this.parketPladser, ...this.balkonPladser].filter((plads) => plads.erValgt);
  }

  // Fjerner ekstra valgte pladser
  fjernOverskydendePladser() {
    const selected = this.valgtePladser;

    while (selected.length > this.antalBilletter) {
      const plads = selected.pop();

      if (plads) {
        plads.erValgt = false;
      }
    }
  }

  // Vælger eller fravælger en plads
  pladsValg(plads: IPlads) {
    if (plads.solgt || this.reservationUdloebet) return;

    if (plads.erValgt) {
      plads.erValgt = false;
      return;
    }

    if (this.valgtePladser.length >= this.antalBilletter) {
      return;
    }

    plads.erValgt = true;
  }

  // Beregner den samlede pris for begge områder
  get samletPris(): number {
    return this.valgtePladser.reduce((samlet, plads) => {
      switch (plads.kategori) {
        case 'A':
          return samlet + 320;
        case 'B':
          return samlet + 240;
        case 'C':
          return samlet + 150;
        default:
          return samlet;
      }
    }, 0);
  }

  // Gemmer bestillingen og fortsætter til opsummeringssiden
  gaaTilOpsumering() {
    if (
      this.reservationUdloebet ||
      this.antalBilletter === 0 ||
      this.valgtePladser.length !== this.antalBilletter
    ) {
      return;
    }

    this.bestillingsService.gemBestilling({
      opfoerelseId: this.opfoerelseId,
      voksenBilletter: this.voksenBilletter,
      boerneBilletter: this.boerneBilletter,
      valgtePladser: this.valgtePladser.map((plads) => ({
        id: plads.id,
        raekke: plads.raekke,
        pladsNummer: plads.pladsNummer,
        kategori: plads.kategori,
        omraade: plads.omraade,
      })),
      samletPris: this.samletPris,
    });

    this.router.navigate(['/opsummering', this.opfoerelseId]);
  }
}
