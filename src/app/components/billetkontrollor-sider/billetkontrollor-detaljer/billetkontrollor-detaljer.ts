
import { Component, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';

// Definerer komponenten til billetkontrollørens forestillingsdetaljer
@Component({
  selector: 'app-billetkontrollor-detaljer',
  standalone: true,
  imports: [DatePipe],
  styleUrl: './billetkontrollor-detaljer.css',
  templateUrl: './billetkontrollor-detaljer.html',
})
export class BilletkontrollorDetaljer implements OnInit {
  private forestillingService = inject(ForestillingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Henter oplysninger om den valgte forestilling
  readonly forestilling = this.forestillingService.readonlyForestillingDetaljer;

  // Henter indlæsningsstatus
  readonly loading = this.forestillingService.readonlyLoading;

  // Henter eventuelle fejl
  readonly error = this.forestillingService.readonlyError;

  // Henter den valgte forestilling, når siden åbnes
  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (id > 0) {
      this.forestillingService.loadDetaljer(id);
    }
  }

  // Navigerer til bestillingssiden for den valgte opførelse
  gaaTilBestilling(forestillingId: number, opfoerelseId: number): void {
    this.router.navigate([
      '/billetkontrollor-bestilling',
      forestillingId,
      opfoerelseId
    ]);
  }

  // Navigerer tilbage til oversigten over forestillinger
  tilbageTilForestillinger(): void {
    this.router.navigate(['/billetkontrollor']);
  }
}
