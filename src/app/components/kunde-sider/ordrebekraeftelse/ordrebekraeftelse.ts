import { Component, computed, inject, input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BestillingService } from '../../../services/bestilling-service';
import { BestillingsData } from '../../../models/bestillings-data.model';
import { DatePipe } from '@angular/common';
import { OpsummeringService } from '../../../services/opsummering-service';

@Component({
  selector: 'app-ordrebekraeftelse',
  imports: [RouterLink, DatePipe],
  templateUrl: './ordrebekraeftelse.html',
  styleUrl: './ordrebekraeftelse.css',
})
export class Ordrebekraeftelse implements OnInit {
  // Modtager bestillingens ID fra ruten
  id = input.required<string>();
  // Omregner bestillingens ID til et tal
  bestillingsId = computed(() => Number(this.id()));

  private opsummeringService = inject(OpsummeringService);
  opsummering = this.opsummeringService.readonlyOpsummering;
  loading = this.opsummeringService.readonlyLoading;
  error = this.opsummeringService.readonlyError;

  bestilling: BestillingsData | null;

  // Henter oplysninger om den valgte opførsel
  ngOnInit() {
    if (this.bestilling && this.bestilling.bestillingsId === this.bestillingsId()) {
      this.opsummeringService.hentOpsummering(this.bestilling.opfoerelseId);
    } else {
      this.bestilling = null;
    }
  }

  private bestillingService = inject(BestillingService);

  constructor() {
    this.bestilling = this.bestillingService.hentBestilling();
  }

  // Åbner browserens udskriftsfunktion, hvor kunden også kan gemme ordrebekræftelsen som PDF
  downloadOrdrebekraeftelse() {
    window.print();
  }
}
