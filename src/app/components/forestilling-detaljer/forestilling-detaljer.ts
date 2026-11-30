
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import ForestillingService from '../../services/forestilling-service';

@Component({
  selector: 'app-forestilling-detaljer',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './forestilling-detaljer.html',
  styleUrl: './forestilling-detaljer.css',
})
export class ForestillingDetaljer implements OnInit {
  private forestillingService = inject(ForestillingService);
  private route = inject(ActivatedRoute);

  // Henter readonly signals fra Service
  forestilling = this.forestillingService.readonlyForestillingDetaljer;
  loading = this.forestillingService.readonlyLoading;
  error = this.forestillingService.readonlyError;

  ngOnInit(): void {
    // Henter den valgte forestillings ID
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Henter detalje og tilhørende opførsler
    this.forestillingService.loadDetaljer(id);
  }
}
