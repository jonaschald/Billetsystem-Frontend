import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import ForestillingService from '../../../services/forestilling-service';

@Component({
  selector: 'app-forestilling-detaljer',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './forestilling-detaljer.html',
  styleUrl: './forestilling-detaljer.css',
})

export class ForestillingDetaljer implements OnInit
{
  private forestillingService = inject(ForestillingService);
  private route = inject(ActivatedRoute);

  // Henter skrivebeskyttede signals fra servicen
  forestilling = this.forestillingService.readonlyForestillingDetaljer;
  loading = this.forestillingService.readonlyLoading;
  error = this.forestillingService.readonlyError;

  ngOnInit(): void
  {
    // Henter ID'et på den valgte forestilling
    const forestillingId = Number(this.route.snapshot.paramMap.get('id'));

    // Henter forestillingens detaljer og tilhørende opførelser
    this.forestillingService.hentDetaljer(forestillingId);
  }
}
