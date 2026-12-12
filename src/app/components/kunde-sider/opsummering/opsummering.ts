import { Component, computed, inject, input, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BestillingService } from '../../../services/bestilling-service';
import { BestillingsData } from '../../../models/bestillings-data.model';
import { OpretBestilling } from '../../../models/opret-bestilling.model';
import { DatePipe } from '@angular/common';
import { OpsummeringService } from '../../../services/opsummering-service';

@Component({
  selector: 'app-opsummering',
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './opsummering.html',
  styleUrl: './opsummering.css',
})
export class Opsummering implements OnInit {
  // Modtager opførelsens ID fra ruten
  id = input.required<string>();

  // Omregner opførelsens ID til et tal
  opfoerelseId = computed(() => Number(this.id()));

  private opsummeringService = inject(OpsummeringService);
  opsummering = this.opsummeringService.readonlyOpsummering;
  loading = this.opsummeringService.readonlyLoading;
  error = this.opsummeringService.readonlyError;

  private bestillingService = inject(BestillingService);
  private router = inject(Router);

  // Loading og error besked ved oprettelse af bestilling
  bestillingLoading = this.bestillingService.readonlyLoading;
  bestillingError = this.bestillingService.readonlyError;

  // Kundens kontaktoplysninger
  bestilling: BestillingsData | null;
  kundeNavn = '';
  kundeEmail = '';
  kundeTelefon = '';
  accepteretHandelsbetingelser = false;

  constructor() {
    this.bestilling = this.bestillingService.hentBestilling();
  }

  // Henter oplysninger om den valgte opførelse
  ngOnInit() {
    this.opsummeringService.hentOpsummering(this.opfoerelseId());
  }

  // Opretter kundens bestilling i databasen
  bekraeftBestilling() {
    if (
      !this.bestilling ||
      this.bestilling.opfoerelseId !== this.opfoerelseId() ||
      !this.kundeNavn.trim() ||
      !this.kundeEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.kundeEmail) ||
      !this.accepteretHandelsbetingelser ||
      this.bestillingLoading()
    ) {
      return;
    }

    // Oplysninger der sendes til backenden
    const data: OpretBestilling = {
      opfoerelseId: this.opfoerelseId(),
      kundeNavn: this.kundeNavn.trim(),
      kundeEmail: this.kundeEmail.trim(),
      kundeTelefon: this.kundeTelefon.trim() || null,
      voksenBilletter: this.bestilling.voksenBilletter,
      boerneBilletter: this.bestilling.boerneBilletter,
      pladsIds: this.bestilling.valgtePladser.map((plads) => plads.id),
    };

    const bestilling = this.bestilling;

    // Opretter bestilling i databasen
    this.bestillingService.gemBestillingIDatabase(data, (svar) => {
      // Gemmer oplysninger fra den oprettede bestilling
      this.bestillingService.gemBestilling({
        ...bestilling,
        bestillingsId: svar.id,
        opfoerelseId: svar.opfoerelseId,
        kundeNavn: data.kundeNavn,
        kundeEmail: data.kundeEmail,
        kundeTelefon: data.kundeTelefon || '',
        bestillingsNummer: svar.id.toString(),
        samletPris: svar.totalPris,
      });

      // Navigerer til ordrebekræftelse
      this.router.navigate(['/ordrebekraeftelse', svar.id]);
    });
  }
}
