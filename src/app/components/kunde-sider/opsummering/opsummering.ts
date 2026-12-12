import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BestillingsService, BestillingsData, OpretBestilling } from '../../../services/bestilling-service';
import { DatePipe } from '@angular/common';
import { OpsummeringService } from '../../../services/opsummering-service';

@Component({
  selector: 'app-opsummering',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './opsummering.html',
  styleUrl: './opsummering.css',
})
export class Opsummering implements OnInit {
  // Henter opførelsens ID fra ruten
  private rute = inject(ActivatedRoute);
  opfoerelseId = Number(this.rute.snapshot.paramMap.get('id'));

  private opsummeringService = inject(OpsummeringService);
  opsummering = this.opsummeringService.readonlyOpsummering;
  loading = this.opsummeringService.readonlyLoading;
  error = this.opsummeringService.readonlyError;

  private bestillingsService = inject(BestillingsService);
  private router = inject(Router);

  // Loading og error besked ved oprettelse af bestilling
  bestillingLoading = this.bestillingsService.readonlyLoading;
  bestillingError = this.bestillingsService.readonlyError;

  // Kundens kontaktoplysninger
  bestilling: BestillingsData | null;
  kundeNavn = '';
  kundeEmail = '';
  kundeTelefon = '';
  accepteretHandelsbetingelser = false;

  constructor() {
    this.bestilling = this.bestillingsService.hentBestilling();
  }

  // Henter oplysninger om den valgte opførelse
  ngOnInit() {
    this.opsummeringService.hentOpsummering(this.opfoerelseId);
  }

  // Opretter kundens bestilling i databasen
  bekraeftBestilling() {
    if (
      !this.bestilling ||
      this.bestilling.opfoerelseId !== this.opfoerelseId ||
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
      opfoerelseId: this.opfoerelseId,
      kundeNavn: this.kundeNavn.trim(),
      kundeEmail: this.kundeEmail.trim(),
      kundeTelefon: this.kundeTelefon.trim() || null,
      voksenBilletter: this.bestilling.voksenBilletter,
      boerneBilletter: this.bestilling.boerneBilletter,
      pladsIds: this.bestilling.valgtePladser.map((plads) => plads.id),
    };

    const bestilling = this.bestilling;

    // Opretter bestilling i databasen
    this.bestillingsService.gemBestillingIDatabase(data, (svar) => {
      // Gemmer oplysninger fra den oprettede bestilling
      this.bestillingsService.gemBestilling({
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
