import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  BestillingsService,
  BestillingsData,
  OpretBestilling,
} from '../../../services/bestilling-service';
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
  // Rute til localhost:4200/opsumering/opførelsesId
  private rute = inject(ActivatedRoute);
  opfoerelseId = Number(this.rute.snapshot.paramMap.get('id'));

  private opsummeringService = inject(OpsummeringService);
  opsummering = this.opsummeringService.readonlyOpsummering;
  loading = this.opsummeringService.readonlyLoading;
  error = this.opsummeringService.readonlyError;

  private bookingService = inject(BestillingsService);
  private router = inject(Router);

  // Loading og error ved oprettelse af bestilling
  bestillingLoading = this.bookingService.readonlyLoading;
  bestillingError = this.bookingService.readonlyError;

  bestilling: BestillingsData | null;
  customerName = '';
  customerEmail = '';
  customerPhone = '';
  acceptedTerms = false;

  constructor() {
    this.bestilling = this.bookingService.hentBestilling();
  }

  // Henter oplysniner om den valgte opførsel
  ngOnInit() {
    this.opsummeringService.loadOpsummering(this.opfoerelseId);
  }

  // Opretter kundens bestilling i databasen
  confirmOrder() {
    if (
      !this.bestilling ||
      this.bestilling.opfoerelseId !== this.opfoerelseId ||
      !this.customerName.trim() ||
      !this.customerEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.customerEmail) ||
      !this.acceptedTerms ||
      this.bestillingLoading()
    ) {
      return;
    }

    // Oplysninger der seldes til backenden
    const data: OpretBestilling = {
      opfoerelseId: this.opfoerelseId,
      kundeNavn: this.customerName.trim(),
      kundeEmail: this.customerEmail.trim(),
      kundeTelefon: this.customerPhone.trim() || null,
      voksenBilletter: this.bestilling.voksenBilletter,
      boerneBilletter: this.bestilling.boerneBilletter,
      pladsIds: this.bestilling.valgtePladser.map(plads => plads.id)
    };

    const bestilling = this.bestilling;

    // Opretter bestilling i databasen
    this.bookingService.gemBestillingIDatabase(data, svar => {
      // Gemmer oplysninger fra den oprettede bestilling
      this.bookingService.gemBestilling({
        ...bestilling,
        bestillingsId: svar.id,
        opfoerelseId: svar.opfoerelseId,
        kundeNavn: data.kundeNavn,
        kundeEmail: data.kundeEmail,
        kundeTelefon: data.kundeTelefon || '',
        bestillingsNummer: svar.id.toString(),
        samletPris: svar.totalPris,
      });

      // Navigerer til bekræftelsessiden
      this.router.navigate(['/ordrebekraeftelse', svar.id]);
    });
  }
}
