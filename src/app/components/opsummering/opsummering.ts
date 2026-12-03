import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BestillingsService, BestillingsData } from '../../services/bestilling';
import { DatePipe } from '@angular/common';
import { OpsummeringService } from '../../services/opsummering-service';

@Component({
  selector: 'app-opsummering',
  standalone: true,
  imports: [RouterLink, FormsModule, DatePipe],
  templateUrl: './opsummering.html',
  styleUrl: './opsummering.css',
})
export class Opsummering implements OnInit {
  // Rute til localhost:4200/billetbestilling/opførelsesId
  private rute = inject(ActivatedRoute);
  opfoerelseId = Number(this.rute.snapshot.paramMap.get('id'));

  private opsummeringService = inject(OpsummeringService);
  opsummering = this.opsummeringService.readonlyOpsummering;
  loading = this.opsummeringService.readonlyLoading;
  error = this.opsummeringService.readonlyError;

  bestilling: BestillingsData | null;
  customerName = '';
  customerEmail = '';
  customerPhone = '';
  acceptedTerms = false;

  constructor(
    private bookingService: BestillingsService,
    private router: Router,
  ) {
    this.bestilling = this.bookingService.hentBestilling();
  }
  ngOnInit() {
    this.opsummeringService.loadOpsummering(this.opfoerelseId);
  }

  confirmOrder() {
    if (
      !this.bestilling ||
      !this.customerName.trim() ||
      !this.customerEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.customerEmail) ||
      !this.customerPhone.trim() ||
      !this.acceptedTerms
    ) {
      return;
    }

    // Opretter et midlertidigt bookingnummer
    const bookingNumber = 'DKT-' + Date.now();

    // Gemmer kundens oplysninger sammen med bestillingen
    this.bookingService.gemBestilling({
      ...this.bestilling,
      kundeNavn: this.customerName.trim(),
      kundeEmail: this.customerEmail.trim(),
      kundeTelefon: this.customerPhone.trim(),
      bestillingsNummer: bookingNumber,
    });

    // Navigerer til bekræftelsessiden
    this.router.navigate(['/ordrebekraeftelse']);
  }
}
