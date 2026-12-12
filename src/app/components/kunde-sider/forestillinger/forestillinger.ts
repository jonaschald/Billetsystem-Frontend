import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';

@Component({
  selector: 'app-forestillinger',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './forestillinger.html',
  styleUrl: './forestillinger.css',
})
export class Forestillinger implements OnInit
{
  // Giver adgang til forestillingsservicen
  private forestillingService = inject(ForestillingService);

  // Henter listen over forestillinger fra servicen
  readonly forestillinger = this.forestillingService.readonlyForestillinger;

  // Henter status for indlæsning af data
  readonly loading = this.forestillingService.readonlyLoading;

  // Henter eventuelle fejlmeddelelser fra servicen
  readonly error = this.forestillingService.readonlyError;

  ngOnInit(): void {
    // Henter alle forestillinger fra servicen
    this.forestillingService.hentAlleOffentligeForestillinger();
  }
}
