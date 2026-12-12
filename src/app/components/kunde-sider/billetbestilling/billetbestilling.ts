import { Component, computed, effect, inject, input, OnDestroy, OnInit, signal, } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BestillingService } from '../../../services/bestilling-service';
import { BilletbestillingService } from '../../../services/billetbestilling-service';
import { DatePipe } from '@angular/common';
import { Plads } from '../../../models/plads.model';
import { PladskortPlads } from '../../../models/pladskort-plads.model';

@Component({
  selector: 'app-billetbestilling',
  imports: [RouterLink, DatePipe],
  templateUrl: './billetbestilling.html',
  styleUrl: './billetbestilling.css',
})
export class Billetbestilling implements OnInit, OnDestroy
{
  // Modtager opførelsens ID fra ruten
  id = input.required<string>();
  // Omregner opførelsens ID til et tal
  opfoerelseId = computed(() => Number(this.id()));

  private billetbestillingService = inject(BilletbestillingService);
  billetbestilling = this.billetbestillingService.readonlyBilletbestilling;
  loading = this.billetbestillingService.readonlyLoading;
  error = this.billetbestillingService.readonlyError;

  // Pladser i Parket
  parketPladser: PladskortPlads[] = [];

  // Pladser på balkonen
  balkonPladser: PladskortPlads[] = [];

  voksenBilletter = 2;
  boerneBilletter = 0;

  // Reservationstiden er 10 minutter (600 sekunder)
  reservationstidTilbage = signal(600);
  reservationUdloebet = signal(false);

  private tidsInterval?: ReturnType<typeof setInterval>;

  private bestillingService = inject(BestillingService);
  private router = inject(Router);

  constructor() {
    // Opdaterer automatisk pladskortet, når signalet billetbestilling ændres
    effect(() => {
      const data = this.billetbestilling();

      if (data) {
        this.hentPladser(data.pladser);
      }
    });
  }

  ngOnInit() {
    this.startReservationstimer();

    // Henter oplysninger om den valgte opførelse
    this.billetbestillingService.hentBilletbestilling(this.opfoerelseId());
  }

  ngOnDestroy() {
    this.stopReservationstimer();
  }

  // Henter pladser fra databasen og opdeler dem i parket og balkon
  hentPladser(pladser: Plads[]): void {
    this.parketPladser = [];
    this.balkonPladser = [];

    for (const plads of pladser) {
      const pladsTilPladskort: PladskortPlads = {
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
        this.parketPladser.push(pladsTilPladskort);
      } else if (plads.omraade === 'Balkon') {
        this.balkonPladser.push(pladsTilPladskort);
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

  // Starter reservationstimeren og tæller ned med 1 sekund ad gangen
  // Når tiden udløber, markeres reservationen som udløbet, og timeren stoppes
  startReservationstimer() {
    this.tidsInterval = setInterval(() => {
      if (this.reservationstidTilbage() > 0) {
        this.reservationstidTilbage.update((tid) => tid - 1);
      }

      if (this.reservationstidTilbage() === 0) {
        this.reservationUdloebet.set(true);
        this.stopReservationstimer();
      }
    }, 1000);
  }

  // Stopper reservationstimeren og nulstiller intervallet
  stopReservationstimer() {
    if (this.tidsInterval) {
      clearInterval(this.tidsInterval);
      this.tidsInterval = undefined;
    }
  }

  // Omregner reservationstiden fra sekunder til minutter og sekunder
  reservationstid = computed(() => {
    const minutter = Math.floor(this.reservationstidTilbage() / 60);
    const sekunder = this.reservationstidTilbage() % 60;

    return `${minutter}:${sekunder.toString().padStart(2, '0')}`;
  });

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
  get valgtePladser(): PladskortPlads[] {
    return [...this.parketPladser, ...this.balkonPladser].filter((plads) => plads.erValgt);
  }

  // Fjerner ekstra valgte pladser
  fjernOverskydendePladser() {
    const valgtePladser = this.valgtePladser;

    while (valgtePladser.length > this.antalBilletter) {
      const plads = valgtePladser.pop();

      if (plads) {
        plads.erValgt = false;
      }
    }
  }

  // Vælger eller fravælger en plads
  pladsValg(plads: PladskortPlads) {
    if (plads.solgt || this.reservationUdloebet()) return;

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
    return this.valgtePladser.reduce((samlet, plads, index) => {
      if (index < this.voksenBilletter) {
        return samlet + plads.pris;
      } else {
        return samlet + 150;
      }
    }, 0);
  }

  // Gemmer bestillingen og fortsætter til opsummeringssiden
  gaaTilOpsummering() {
    if (
      this.reservationUdloebet() ||
      this.antalBilletter === 0 ||
      this.valgtePladser.length !== this.antalBilletter
    ) {
      return;
    }

    this.bestillingService.gemBestilling({
      opfoerelseId: this.opfoerelseId(),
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

    this.router.navigate(['/opsummering', this.opfoerelseId()]);
  }
}
