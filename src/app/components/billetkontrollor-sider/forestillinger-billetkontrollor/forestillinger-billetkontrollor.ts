import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';

// Definerer komponenten til billetkontrollørens forestillingsoversigt
@Component({
  selector: 'app-forestillinger-billetkontrollor',
  standalone: true,
  imports: [],
  styleUrl: './forestillinger-billetkontrollor.css',
  templateUrl: './forestillinger-billetkontrollor.html',
})

export class ForestillingerBilletkontrollor implements OnInit
{
  private forestillingService = inject(ForestillingService);
  private router = inject(Router);

  // Henter listen over forestillinger
  readonly forestillinger = this.forestillingService.readonlyForestillinger;

  // Henter indlæsningsstatus
  readonly loading = this.forestillingService.readonlyLoading;

  // Henter eventuelle fejl
  readonly error = this.forestillingService.readonlyError;

  // Henter både offentlige og inviterede forestillinger
  ngOnInit(): void {
    this.forestillingService.loadAlleForestillinger();
  }

  // Logger brugeren ud og navigerer til login-siden
  logUd(): void {
    this.router.navigate(['/login']);
  }
}
