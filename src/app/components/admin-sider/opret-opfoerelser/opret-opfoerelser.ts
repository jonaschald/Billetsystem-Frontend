
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import ForestillingService from '../../../services/forestilling-service';

interface OpfoerelseVisning {
  forestillingTitel: string;
  dato: string;
  tid: string;
  status: string;
}

@Component({
  selector: 'app-opret-opfoerelser',
  standalone: true,
  imports: [FormsModule, RouterLink],
  styleUrl: './opret-opfoerelser.css',
  templateUrl: './opret-opfoerelser.html',
})
export class OpretOpfoerelser implements OnInit {

  private forestillingService = inject(ForestillingService);
  private router = inject(Router);

  readonly forestillinger = this.forestillingService.readonlyForestillinger;
  readonly loading = this.forestillingService.readonlyLoading;
  readonly error = this.forestillingService.readonlyError;

  valgtForestillingId: number | null = null;
  dato = '';
  tid = '';
  status = 'Planlagt';

  opfoerelser: OpfoerelseVisning[] = [];

  ngOnInit(): void {
    this.forestillingService.loadAll();
  }

  // Logger brugeren ud og navigerer til login-siden
  logUd(): void {
    this.router.navigate(['/login']);
  }

  // Opretter en ny opførelse i den midlertidige liste
  opretOpfoerelse(): void {
    if (
      this.valgtForestillingId === null ||
      !this.dato ||
      !this.tid ||
      !this.status
    ) {
      alert('Udfyld venligst alle felter.');
      return;
    }

    const valgtForestilling = this.forestillinger().find(
      forestilling => forestilling.id === this.valgtForestillingId
    );

    if (!valgtForestilling) {
      alert('Vælg venligst en gyldig forestilling.');
      return;
    }

    this.opfoerelser.push({
      forestillingTitel: valgtForestilling.titel,
      dato: this.dato,
      tid: this.tid,
      status: this.status,
    });

    this.valgtForestillingId = null;
    this.dato = '';
    this.tid = '';
    this.status = 'Planlagt';
  }
}
