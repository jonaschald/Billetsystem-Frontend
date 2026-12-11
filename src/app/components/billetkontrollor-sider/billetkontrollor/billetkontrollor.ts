import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';

// Definerer komponenten til billetkontrolløren
@Component({
  selector: 'app-billetkontrollor',
  standalone: true,
  imports: [],
  styleUrl: './billetkontrollor.css',
  templateUrl: './billetkontrollor.html',
})
export class Billetkontrollor implements OnInit {
  private forestillingService = inject(ForestillingService);
  private router = inject(Router);

  // Henter listen over forestillinger
  readonly forestillinger = this.forestillingService.readonlyForestillinger;

  // Henter indlæsningsstatus
  readonly loading = this.forestillingService.readonlyLoading;

  // Henter eventuelle fejl
  readonly error = this.forestillingService.readonlyError;

  // Henter offentlige og inviterede forestillinger
  ngOnInit(): void {
    this.forestillingService.loadAlleForestillinger();
  }

  // Logger brugeren ud og navigerer til login-siden
  logUd(): void {
    this.router.navigate(['/login']);
  }
}
